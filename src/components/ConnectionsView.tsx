import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from 'd3-force';
import { ZoomIn, ZoomOut, RotateCcw, ArrowUpRight, Info } from 'lucide-react';
import type { EvidenceDocument, GraphNode, GraphEdge, GraphNodeType } from '../types';
import { INITIAL_GRAPH_NODES, INITIAL_GRAPH_EDGES } from '../data/demoCase';

interface ConnectionsViewProps {
  documents: EvidenceDocument[];
  onOpenDocument: (docId: string, sectionId?: string) => void;
}

interface SimNode extends GraphNode, SimulationNodeDatum {
  x: number;
  y: number;
}

interface SimEdge extends SimulationLinkDatum<SimNode> {
  edgeData: GraphEdge;
}

const NODE_COLORS: Record<GraphNodeType, string> = {
  document: '#2D9D9B',
  person: '#5B8DEF',
  date: '#94A3B8',
  event: '#D99B43',
  fact: '#A78BFA',
};

const NODE_LABELS: Record<GraphNodeType, string> = {
  document: 'Document',
  person: 'Person',
  date: 'Date',
  event: 'Event',
  fact: 'Extracted Fact',
};

export function ConnectionsView({ documents, onOpenDocument }: ConnectionsViewProps) {
  const [filterType, setFilterType] = useState<'all' | GraphNodeType>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('event-dock-denied');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingIdRef = useRef<string | null>(null);

  // Dynamically include uploaded documents connected to any matched entities
  const { allNodes, allEdges } = useMemo(() => {
    const nodes: GraphNode[] = [...INITIAL_GRAPH_NODES];
    const edges: GraphEdge[] = [...INITIAL_GRAPH_EDGES];

    const personMatchers = [
      { id: 'person-vance', term: 'vance' },
      { id: 'person-chen', term: 'chen' },
      { id: 'person-nair', term: 'nair' },
      { id: 'person-kowalski', term: 'kowalski' },
      { id: 'person-halstead', term: 'halstead' },
      { id: 'date-oct14', term: 'october 14' },
      { id: 'date-oct14', term: '2026-10-14' },
      { id: 'date-oct15', term: 'october 15' },
      { id: 'date-oct15', term: '2026-10-15' },
    ];

    for (const doc of documents) {
      if (nodes.some((n) => n.id === doc.id)) continue;
      const joined = doc.sections.map((s) => `${s.heading} ${s.content}`).join(' ').toLowerCase();
      nodes.push({
        id: doc.id,
        label: doc.name,
        type: 'document',
        description: doc.summary,
        sourceDocIds: [doc.id],
        status: 'documented',
      });

      const linked = new Set<string>();
      for (const m of personMatchers) {
        if (!linked.has(m.id) && joined.includes(m.term)) {
          linked.add(m.id);
          edges.push({
            id: `upload-edge-${doc.id}-${m.id}`,
            source: doc.id,
            target: m.id,
            relation: 'mentions in upload',
            classification: 'cross-reference',
            evidenceNote: `Keyword match "${m.term}" detected in ${doc.name}.`,
            sourceDocId: doc.id,
            sectionId: doc.sections[0]?.id || '',
            page: 1,
          });
        }
      }
    }

    return { allNodes: nodes, allEdges: edges };
  }, [documents]);

  // Visible subset based on filter
  const { visibleNodes, visibleEdges } = useMemo(() => {
    if (filterType === 'all') {
      return { visibleNodes: allNodes, visibleEdges: allEdges };
    }
    const primaryIds = new Set(allNodes.filter((n) => n.type === filterType).map((n) => n.id));
    const edges = allEdges.filter((e) => primaryIds.has(e.source) || primaryIds.has(e.target));
    const neededIds = new Set<string>(primaryIds);
    edges.forEach((e) => {
      neededIds.add(e.source);
      neededIds.add(e.target);
    });
    return {
      visibleNodes: allNodes.filter((n) => neededIds.has(n.id)),
      visibleEdges: edges,
    };
  }, [allNodes, allEdges, filterType]);

  // Run deterministic d3-force layout once per graph shape change
  useEffect(() => {
    const width = 820;
    const height = 560;
    const simNodes: SimNode[] = visibleNodes.map((n, idx) => {
      const angle = (idx / Math.max(1, visibleNodes.length)) * Math.PI * 2;
      const radius = 150 + (idx % 3) * 42;
      return {
        ...n,
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
      };
    });

    const nodeById = new Map(simNodes.map((n) => [n.id, n]));
    const simLinks: SimEdge[] = visibleEdges
      .filter((e) => nodeById.has(e.source) && nodeById.has(e.target))
      .map((e) => ({
        source: e.source,
        target: e.target,
        edgeData: e,
      }));

    const simulation = forceSimulation(simNodes)
      .force(
        'link',
        forceLink<SimNode, SimEdge>(simLinks)
          .id((d) => d.id)
          .distance(108)
          .strength(0.55)
      )
      .force('charge', forceManyBody().strength(-390))
      .force('center', forceCenter(width / 2, height / 2))
      .force('collide', forceCollide<SimNode>(42));

    for (let i = 0; i < 160; i++) {
      simulation.tick();
    }
    simulation.stop();

    const nextPos: Record<string, { x: number; y: number }> = {};
    for (const n of simNodes) {
      nextPos[n.id] = {
        x: Math.max(76, Math.min(width - 76, n.x)),
        y: Math.max(48, Math.min(height - 48, n.y)),
      };
    }
    setPositions(nextPos);
  }, [visibleNodes, visibleEdges]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingIdRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 820 / rect.width;
    const scaleY = 560 / rect.height;
    const cx = 410;
    const cy = 280;
    const rawX = (e.clientX - rect.left) * scaleX;
    const rawY = (e.clientY - rect.top) * scaleY;
    const x = Math.max(60, Math.min(760, cx + (rawX - cx) / zoom));
    const y = Math.max(40, Math.min(520, cy + (rawY - cy) / zoom));
    const id = draggingIdRef.current;
    setPositions((prev) => ({ ...prev, [id]: { x, y } }));
  };

  const handlePointerUp = () => {
    draggingIdRef.current = null;
  };

  const selectedNode = useMemo(
    () => allNodes.find((n) => n.id === selectedNodeId) ?? allNodes[0],
    [allNodes, selectedNodeId]
  );

  const selectedEdges = useMemo(
    () =>
      allEdges.filter(
        (e) => e.source === selectedNode?.id || e.target === selectedNode?.id
      ),
    [allEdges, selectedNode]
  );

  const focusNodeId = hoveredNodeId || selectedNodeId;
  const connectedToFocus = useMemo(() => {
    const s = new Set<string>([focusNodeId]);
    visibleEdges.forEach((e) => {
      if (e.source === focusNodeId) s.add(e.target);
      if (e.target === focusNodeId) s.add(e.source);
    });
    return s;
  }, [focusNodeId, visibleEdges]);

  const getDocName = (docId: string) =>
    documents.find((d) => d.id === docId)?.name || docId;

  return (
    <div className="view-enter mx-auto w-full max-w-[1320px] space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Evidence Connection Map
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            Interactive graph of documented relationships across people, dates, events, and source files
          </p>
        </div>

        {/* Type Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0F16] p-1">
          {([
            ['all', 'All Nodes'],
            ['document', 'Documents'],
            ['person', 'People'],
            ['date', 'Dates'],
            ['event', 'Events'],
            ['fact', 'Facts'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilterType(key)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                filterType === key
                  ? 'bg-[#14232A] text-[#5EC2BF]'
                  : 'text-[#8391A6] hover:text-[#E6E9EE]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Graph Canvas + Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        <div className="rounded-xl border border-[#1F2937] bg-[#0B0F16] overflow-hidden xl:col-span-8">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#192230] px-4 py-2.5 text-[11.5px] text-[#8391A6]">
            <div className="flex flex-wrap items-center gap-4">
              {Object.entries(NODE_LABELS).map(([type, label]) => (
                <span key={type} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: NODE_COLORS[type as GraphNodeType] }}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                className="rounded p-1.5 hover:bg-[#141B26] hover:text-white"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                className="rounded p-1.5 hover:bg-[#141B26] hover:text-white"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="rounded p-1.5 hover:bg-[#141B26] hover:text-white"
                aria-label="Reset zoom"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive SVG Canvas */}
          <div className="relative h-[500px] sm:h-[560px] w-full bg-[radial-gradient(#1A2433_1px,transparent_1px)] [background-size:24px_24px]">
            <svg
              ref={svgRef}
              viewBox="0 0 820 560"
              className="h-full w-full cursor-grab active:cursor-grabbing select-none"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <g transform={`translate(410 280) scale(${zoom}) translate(-410 -280)`}>
                {/* Edges */}
                {visibleEdges.map((edge) => {
                  const s = positions[edge.source];
                  const t = positions[edge.target];
                  if (!s || !t) return null;
                  const isHighlighted =
                    edge.source === focusNodeId || edge.target === focusNodeId;
                  const isDiscrepancy = edge.classification === 'discrepancy';
                  const isCrossRef = edge.classification === 'cross-reference';

                  return (
                    <g key={edge.id}>
                      <line
                        x1={s.x}
                        y1={s.y}
                        x2={t.x}
                        y2={t.y}
                        stroke={
                          isDiscrepancy
                            ? '#D99B43'
                            : isHighlighted
                              ? '#5EC2BF'
                              : '#2A3648'
                        }
                        strokeWidth={isHighlighted ? 2 : 1.1}
                        strokeDasharray={
                          isDiscrepancy ? '5 3' : isCrossRef ? '3 3' : undefined
                        }
                        opacity={isHighlighted ? 0.95 : hoveredNodeId ? 0.18 : 0.65}
                      />
                    </g>
                  );
                })}

                {/* Nodes */}
                {visibleNodes.map((node) => {
                  const pos = positions[node.id];
                  if (!pos) return null;
                  const isSelected = node.id === selectedNodeId;
                  const isDimmed = hoveredNodeId !== null && !connectedToFocus.has(node.id);
                  const color = NODE_COLORS[node.type];
                  const shortLabel =
                    node.label.length > 22 ? `${node.label.slice(0, 20)}…` : node.label;
                  const boxWidth = Math.max(96, shortLabel.length * 6.4 + 22);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      opacity={isDimmed ? 0.25 : 1}
                      className="cursor-pointer transition-opacity duration-150"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        draggingIdRef.current = node.id;
                        setSelectedNodeId(node.id);
                      }}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                    >
                      <rect
                        x={-boxWidth / 2}
                        y={-15}
                        width={boxWidth}
                        height={30}
                        rx={6}
                        fill={isSelected ? '#16272F' : '#101620'}
                        stroke={
                          isSelected
                            ? '#5EC2BF'
                            : node.status === 'discrepancy'
                              ? '#D99B43'
                              : color
                        }
                        strokeWidth={isSelected ? 2 : 1.15}
                      />
                      <circle cx={-boxWidth / 2 + 10} cy={0} r={3.2} fill={color} />
                      <text
                        x={4}
                        y={4}
                        textAnchor="middle"
                        fill={isSelected ? '#F8FAFC' : '#D1D9E6'}
                        fontSize={10.5}
                        fontFamily="Public Sans, system-ui, sans-serif"
                        fontWeight={isSelected ? 600 : 500}
                      >
                        {shortLabel}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Line style legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#192230] px-4 py-2.5 text-[11.5px] text-[#7B899D]">
            <div className="flex flex-wrap items-center gap-4">
              <span>Solid line — Documented record</span>
              <span>Short dash — Cross-reference</span>
              <span className="text-[#EAB668]">Amber dash — Discrepancy</span>
            </div>
            <span>Drag nodes to rearrange · Click to inspect sources</span>
          </div>
        </div>

        {/* Right: Selected Node Inspector */}
        <aside className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-5 xl:col-span-4 space-y-5">
          {selectedNode ? (
            <>
              <div>
                <p className="font-mono text-[11px] text-[#5EC2BF]">
                  {NODE_LABELS[selectedNode.type]} ·{' '}
                  {selectedNode.status === 'discrepancy'
                    ? 'Discrepancy noted'
                    : selectedNode.status === 'unverified'
                      ? 'Requires verification'
                      : 'Documented in records'}
                </p>
                <h2 className="mt-1 font-[Manrope] text-lg font-semibold text-[#F8FAFC]">
                  {selectedNode.label}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#CBD5E1]">
                  {selectedNode.description}
                </p>
              </div>

              <div className="rounded-lg border border-[#1F2937] bg-[#0B0F16] p-3 flex items-start gap-2.5 text-[12px] text-[#9AA6B8]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5EC2BF]" />
                <span>
                  Graph links represent extracted source relationships only — not verified conclusions of responsibility.
                </span>
              </div>

              {/* Linked Relationships */}
              <div className="border-t border-[#192230] pt-4">
                <p className="text-[11.5px] font-medium text-[#7B899D] mb-2.5">
                  Connected Relationships ({selectedEdges.length})
                </p>
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {selectedEdges.map((edge) => {
                    const otherId =
                      edge.source === selectedNode.id ? edge.target : edge.source;
                    const otherNode = allNodes.find((n) => n.id === otherId);
                    if (!otherNode) return null;

                    return (
                      <div
                        key={edge.id}
                        className="rounded-lg border border-[#192230] bg-[#111722] p-3 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => setSelectedNodeId(otherNode.id)}
                            className="text-left text-[12.5px] font-medium text-[#F1F5F9] hover:text-[#5EC2BF]"
                          >
                            {otherNode.label}
                          </button>
                          <span
                            className={`text-[10.5px] whitespace-nowrap ${
                              edge.classification === 'discrepancy'
                                ? 'text-[#EAB668]'
                                : 'text-[#7B899D]'
                            }`}
                          >
                            {edge.classification}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#9AA6B8]">
                          {edge.relation} · {edge.evidenceNote}
                        </p>
                        <button
                          onClick={() => onOpenDocument(edge.sourceDocId, edge.sectionId)}
                          className="inline-flex items-center gap-1 pt-0.5 font-mono text-[11px] text-[#5EC2BF] hover:underline"
                        >
                          {getDocName(edge.sourceDocId)} (p.{edge.page})
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
