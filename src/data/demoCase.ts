import {
  InvestigationCase,
  EvidenceDocument,
  QueryAnswer,
  ActivityItem,
  GraphNode,
  GraphEdge,
} from '../types';

export const ANALYST_AVATAR_URL = '/src/assets/images/analyst_avatar_1797660603628.jpg';
export const CASE_BANNER_URL = '/src/assets/images/case_lab_banner_1797660603670.jpg';

export const DEMO_CASES: InvestigationCase[] = [
  {
    id: 'FQ-2026-001',
    name: 'The Missing Prototype',
    description:
      'A fictional demonstration investigation examining the unexplained absence of the Helios-IV Optical Timing Core from Cleanroom Vault B-4 at Kestrel Applied Photonics Lab.',
    organization: 'Kestrel Applied Photonics Lab (Fictional)',
    location: 'Harborview Science Park, Building B',
    assetRef: 'Helios-IV Optical Timing Core (Serial KAP-HT4-019)',
    incidentDate: '2026-10-14',
    openedDate: '2026-10-15',
    isDemo: true,
    leadAnalyst: 'Hannah Mercer',
    bannerUrl: CASE_BANNER_URL,
  },
];

export const DEMO_DOCUMENTS: EvidenceDocument[] = [
  {
    id: 'doc-incident-report',
    caseId: 'FQ-2026-001',
    name: 'Incident_Report.pdf',
    fileType: 'PDF',
    category: 'Official Reports',
    status: 'Processed',
    uploadedAt: '2026-10-15T09:42:00Z',
    author: 'Priya Nair, Laboratory Security Coordinator',
    fileSizeBytes: 184320,
    pageCount: 3,
    summary:
      'Initial security intake filed on October 15, 2026 documenting the reported absence of prototype KAP-HT4-019 from Cleanroom Vault B-4, absence of forced entry, camera #C-04 maintenance gap, and preliminary witness timing.',
    isDemo: true,
    sections: [
      {
        id: 'ir-1-1',
        page: 1,
        heading: 'Section 1.1 — Case Intake and Asset Identification',
        metadata: 'Filed 2026-10-15 09:42 · Ref IR-2026-1015-B4',
        content:
          'This demonstration incident report records the reported absence of the Helios-IV Optical Timing Core (Asset Serial KAP-HT4-019), a bench-scale photonic timing module housed inside Cleanroom Vault B-4 at Kestrel Applied Photonics Lab. No signs of forced physical entry, latch tampering, or door-ajar alarm activation were observed during the preliminary walkthrough conducted at 08:25 on October 15, 2026. The last confirmed visual inventory of KAP-HT4-019 inside Vault B-4 was signed off by Dr. Elena Vance (Badge KV-104) on October 14, 2026 at 17:40 prior to end-of-shift lockdown.',
      },
      {
        id: 'ir-1-2',
        page: 2,
        heading: 'Section 1.2 — Discovery Timeline and Immediate Response',
        metadata: 'Incident Window: 2026-10-14 17:40 to 2026-10-15 08:15',
        content:
          'Dr. Elena Vance notified Laboratory Security Coordinator Priya Nair (Badge KV-007) at 08:15 on October 15, 2026 after entering Vault B-4 and finding the primary anti-vibration storage cradle empty. The secondary calibration case remained sealed on Shelf 2. Security placed an administrative hold on East Wing access logs and requested an export of internal messaging related to Helios-IV calibration schedules between October 13 and October 15, 2026. No alarm notifications fired inside Vault B-4 during the night of October 14, 2026.',
      },
      {
        id: 'ir-1-3',
        page: 2,
        heading: 'Section 1.3 — Preliminary Facility and Camera Observations',
        metadata: 'East Wing Corridor · Camera #C-04',
        content:
          'During an initial verbal check with night-shift facilities technician David Kowalski (Badge KV-209), Kowalski preliminarily mentioned hearing a rolling utility cart near Vault B-4 at around 21:30 on October 14, 2026. Overhead corridor lights in Wing B flickered briefly during an automated HVAC load transfer at approximately 21:00. Separately, East Wing corridor camera #C-04 recorded a 12-minute gap in video continuity between 21:28 and 21:40 on October 14, 2026; facilities IT marked this interval as a scheduled firmware reboot, though the initiator account is not included in the camera summary export.',
      },
      {
        id: 'ir-1-4',
        page: 3,
        heading: 'Section 1.4 — Scope Boundaries and Open Items',
        metadata: 'Status: Fact-Finding Intake · No Attribution Made',
        content:
          'At the time of filing, badge-reader logs for October 14, 2026 and the formal signed statement from David Kowalski had not yet been reconciled against this intake summary. This report documents observations only and does not establish whether KAP-HT4-019 was relocated for authorized chamber testing, temporarily misplaced, or removed without approval. Follow-up verification of Auxiliary Chamber C-2 (Bay 3), Transfer Form TF-88, and east-wing reader clock synchronization is required.',
      },
    ],
  },
  {
    id: 'doc-witness-statement',
    caseId: 'FQ-2026-001',
    name: 'Witness_Statement.pdf',
    fileType: 'PDF',
    category: 'Witness Statements',
    status: 'Processed',
    uploadedAt: '2026-10-15T11:35:00Z',
    author: 'David Kowalski (Recorded by Priya Nair)',
    fileSizeBytes: 142848,
    pageCount: 2,
    summary:
      'Signed interview transcript from night-shift technician David Kowalski detailing his corridor inspection at 22:05–22:15 on October 14, 2026, a rolling cart outside Lab Room B-2, and a sighting of Marcus Chen near the east stairwell around 21:45.',
    isDemo: true,
    sections: [
      {
        id: 'ws-2-1',
        page: 1,
        heading: 'Section 2.1 — Interview Context and Declarant Details',
        metadata: 'Recorded 2026-10-15 11:20 · Conference Room B-10',
        content:
          'Declarant: David Kowalski, Night-Shift Facilities Technician (Badge KV-209), employed at Kestrel Applied Photonics Lab for four years. Interview conducted by Priya Nair (Badge KV-007) as part of routine fact-finding regarding the October 14, 2026 overnight period in Building B. Kowalski confirmed that his remarks are based on personal recollection and standard maintenance patrol notes.',
      },
      {
        id: 'ws-2-2',
        page: 1,
        heading: 'Section 2.2 — Utility Cart Timing and Corridor Observation',
        metadata: 'Window Recalled: 2026-10-14 22:05 to 22:15',
        content:
          'Kowalski stated that he walked through Corridor B-Wing to inspect the HVAC condenser damper between 22:05 and 22:15 on October 14, 2026. When asked about his earlier verbal remark referencing 21:30, he clarified he had confused his condenser check with an earlier boiler-room round on the lower floor and confirmed via his work-order tablet that he entered B-Wing after 22:05. Outside Lab Room B-2—not directly inside Vault B-4—he observed an insulated grey transport case resting on a rolling utility cart. He did not open the case and could not verify whether it contained KAP-HT4-019.',
      },
      {
        id: 'ws-2-3',
        page: 2,
        heading: 'Section 2.3 — Personnel Sighting and Prior Shift Note',
        metadata: 'Stairwell Distance: approx. 18 meters',
        content:
          'Earlier that evening, at approximately 21:45 on October 14, 2026, Kowalski saw a colleague he identified as Marcus Chen (Badge KV-118) exiting the East Service Stairwell near the lobby landing. According to Kowalski, the individual was carrying a black shoulder equipment satchel rather than a grey rolling cart. Kowalski emphasized he did not see Chen enter Vault B-4 and could not read a badge number from roughly 18 meters away. Separately, Kowalski noted that Dr. Elena Vance had remarked to him at 17:50 that she planned to leave campus by 18:30 and take transit home.',
      },
    ],
  },
  {
    id: 'doc-comm-records',
    caseId: 'FQ-2026-001',
    name: 'Digital_Communication_Records.pdf',
    fileType: 'PDF',
    category: 'Communications',
    status: 'Processed',
    uploadedAt: '2026-10-15T13:18:00Z',
    author: 'IT Archival Export (Case FQ-2026-001)',
    fileSizeBytes: 228352,
    pageCount: 3,
    summary:
      'Preserved export of internal channel messages, conditional transfer emails involving Dr. Owen Halstead, October 14 evening SMS exchanges between Dr. Elena Vance and Marcus Chen, and an automated camera patch ticket.',
    isDemo: true,
    sections: [
      {
        id: 'cr-3-1',
        page: 1,
        heading: 'Section 3.1 — Internal Channel Archive (#helios-calibration)',
        metadata: 'Export Range: 2026-10-13 to 2026-10-15',
        content:
          '[2026-10-13 16:12] Marcus Chen: "Thermal drift looks elevated on bench run 42. Requesting approval to move Helios-IV (KAP-HT4-019) from Vault B-4 to Auxiliary Chamber C-2, Bay 3 for overnight stabilization tomorrow evening." [2026-10-13 16:45] Dr. Elena Vance: "Please hold the physical move until Dr. Owen Halstead signs Transfer Form TF-88. We can check rack power and calibration cables before then, but the core stays locked in B-4 until custody sign-off."',
      },
      {
        id: 'cr-3-2',
        page: 2,
        heading: 'Section 3.2 — Email Thread: Conditional Transfer Review',
        metadata: 'From: Dr. Owen Halstead · 2026-10-14 14:22',
        content:
          'Subject: Re: KAP-HT4-019 Overnight Chamber C-2 Window. From: Dr. Owen Halstead (Advisory Compliance Director, Badge KV-EXT-12). To: Dr. Elena Vance. Cc: Marcus Chen, Priya Nair. "Conceptually cleared for a 12-hour drift window inside Chamber C-2 provided Transfer Form TF-88 is executed and the custody tag is updated on the vault rack before removal. Please archive the signed PDF in the compliance folder."',
      },
      {
        id: 'cr-3-3',
        page: 2,
        heading: 'Section 3.3 — Evening SMS Exchange and Camera Patch Ticket',
        metadata: '2026-10-14 20:54 to 22:41',
        content:
          '[SMS 2026-10-14 20:54] Dr. Elena Vance to Marcus Chen: "Did Halstead\'s custody tag reach the vault rack? I\'m delayed on transit and can\'t check before tomorrow." [SMS 2026-10-14 21:08] Marcus Chen to Dr. Elena Vance: "Going back in briefly to verify rack power and grab the calibration cable. Won\'t remove the core without Form TF-88 signed." [Auto-Ticket IT-4491, 2026-10-14 22:41] Notification sent to Priya Nair: "Automated firmware patch completed on corridor camera #C-04. Offline maintenance window recorded: 2026-10-14 21:28 to 21:40." Ticket metadata does not identify which user account scheduled the patch window.',
      },
      {
        id: 'cr-3-4',
        page: 3,
        heading: 'Section 3.4 — Morning Follow-Up From Compliance Director',
        metadata: 'From: Dr. Owen Halstead · 2026-10-15 09:05',
        content:
          'Subject: Missing Custody Execution — TF-88. From: Dr. Owen Halstead. To: Priya Nair, Dr. Elena Vance, Marcus Chen. "Checking the compliance folder this morning, I have not received a signed copy of Transfer Form TF-88 for KAP-HT4-019. Please place an inventory freeze on both Vault B-4 and Chamber C-2 until the unit is physically accounted for."',
      },
    ],
  },
  {
    id: 'doc-access-log',
    caseId: 'FQ-2026-001',
    name: 'Access_Activity_Log.csv',
    fileType: 'CSV',
    category: 'Technical Logs',
    status: 'Processed',
    uploadedAt: '2026-10-15T14:05:00Z',
    author: 'Building B Electronic Access System',
    fileSizeBytes: 18432,
    pageCount: 1,
    summary:
      'Structured badge-reader export covering 14 access events between October 14, 2026 17:38 and October 15, 2026 08:19 across Vault B-4, Lab Room B-2, East Service Entrance, East Loading Dock B, and Main Lobby Turnstile.',
    isDemo: true,
    csvColumns: ['Timestamp', 'Badge ID', 'Person', 'Door / Zone', 'Direction', 'Result', 'Notes'],
    csvRows: [
      {
        Timestamp: '2026-10-14 17:38:12',
        'Badge ID': 'KV-104',
        Person: 'Dr. Elena Vance',
        'Door / Zone': 'Vault B-4 (Cleanroom)',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'End-of-shift inventory close (visual check 17:40 logged in report)',
      },
      {
        Timestamp: '2026-10-14 17:44:05',
        'Badge ID': 'KV-104',
        Person: 'Dr. Elena Vance',
        'Door / Zone': 'Main Lobby Turnstile',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'Campus departure recorded',
      },
      {
        Timestamp: '2026-10-14 18:10:49',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'Main Lobby Turnstile',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'Regular evening departure',
      },
      {
        Timestamp: '2026-10-14 21:14:22',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'East Service Entrance',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Re-entry six minutes after 21:08 SMS reply',
      },
      {
        Timestamp: '2026-10-14 21:19:08',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'Lab Room B-2',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Adjacent calibration bench area',
      },
      {
        Timestamp: '2026-10-14 21:24:31',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'Vault B-4 (Cleanroom)',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Last granted Vault B-4 entry on October 14',
      },
      {
        Timestamp: '2026-10-14 21:33:50',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'Vault B-4 (Cleanroom)',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'Duration inside 9m 19s; overlaps camera #C-04 gap (21:28–21:40)',
      },
      {
        Timestamp: '2026-10-14 21:36:14',
        'Badge ID': 'KV-104',
        Person: 'Dr. Elena Vance',
        'Door / Zone': 'East Loading Dock B',
        Direction: 'ENTRY',
        Result: 'DENIED',
        Notes: 'After-hours dock profile inactive; unexplained against 20:54 transit SMS',
      },
      {
        Timestamp: '2026-10-14 21:42:07',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'East Service Stairwell',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'Precedes witness sighting at approximately 21:45',
      },
      {
        Timestamp: '2026-10-14 21:48:19',
        'Badge ID': 'KV-118',
        Person: 'Marcus Chen',
        'Door / Zone': 'Main Lobby Turnstile',
        Direction: 'EXIT',
        Result: 'GRANTED',
        Notes: 'Campus exit following stairwell crossing',
      },
      {
        Timestamp: '2026-10-14 22:08:41',
        'Badge ID': 'KV-209',
        Person: 'David Kowalski',
        'Door / Zone': 'Corridor B-Wing',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Matches tablet log for HVAC condenser check',
      },
      {
        Timestamp: '2026-10-14 22:16:02',
        'Badge ID': 'KV-209',
        Person: 'David Kowalski',
        'Door / Zone': 'Lab Room B-2',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Doorway check near rolling cart outside B-2',
      },
      {
        Timestamp: '2026-10-15 08:11:34',
        'Badge ID': 'KV-104',
        Person: 'Dr. Elena Vance',
        'Door / Zone': 'Vault B-4 (Cleanroom)',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Discovery entry on morning of October 15',
      },
      {
        Timestamp: '2026-10-15 08:19:03',
        'Badge ID': 'KV-007',
        Person: 'Priya Nair',
        'Door / Zone': 'Vault B-4 (Cleanroom)',
        Direction: 'ENTRY',
        Result: 'GRANTED',
        Notes: 'Security response walkthrough',
      },
    ],
    sections: [
      {
        id: 'al-4-1',
        page: 1,
        heading: 'Section 4.1 — Early Evening Departures (17:38–18:11)',
        metadata: '2026-10-14 · Badge Readers: B-4, Main Lobby',
        content:
          '2026-10-14 17:38:12 | KV-104 (Dr. Elena Vance) | Vault B-4 (Cleanroom) | EXIT | GRANTED — End-of-shift close. 2026-10-14 17:44:05 | KV-104 (Dr. Elena Vance) | Main Lobby Turnstile | EXIT | GRANTED — Campus departure. 2026-10-14 18:10:49 | KV-118 (Marcus Chen) | Main Lobby Turnstile | EXIT | GRANTED — Regular evening departure.',
      },
      {
        id: 'al-4-2',
        page: 1,
        heading: 'Section 4.2 — Late-Evening Access Window (21:14–21:48)',
        metadata: '2026-10-14 · Includes Last Granted Vault B-4 Access & Denied Dock Attempt',
        content:
          '2026-10-14 21:14:22 | KV-118 (Marcus Chen) | East Service Entrance | ENTRY | GRANTED. 2026-10-14 21:19:08 | KV-118 (Marcus Chen) | Lab Room B-2 | ENTRY | GRANTED. 2026-10-14 21:24:31 | KV-118 (Marcus Chen) | Vault B-4 (Cleanroom) | ENTRY | GRANTED — Last recorded granted Vault B-4 entry on October 14, 2026. 2026-10-14 21:33:50 | KV-118 (Marcus Chen) | Vault B-4 (Cleanroom) | EXIT | GRANTED (duration 9 min 19 sec; overlaps camera #C-04 offline gap 21:28–21:40). 2026-10-14 21:36:14 | KV-104 (Dr. Elena Vance) | East Loading Dock B | ENTRY | DENIED — After-hours dock profile inactive; requires reconciliation against Dr. Vance\'s 20:54 SMS stating she was delayed on transit. 2026-10-14 21:42:07 | KV-118 (Marcus Chen) | East Service Stairwell | EXIT | GRANTED. 2026-10-14 21:48:19 | KV-118 (Marcus Chen) | Main Lobby Turnstile | EXIT | GRANTED.',
      },
      {
        id: 'al-4-3',
        page: 1,
        heading: 'Section 4.3 — Maintenance Patrol & Morning Discovery (22:08–08:19)',
        metadata: '2026-10-14 Night to 2026-10-15 Morning',
        content:
          '2026-10-14 22:08:41 | KV-209 (David Kowalski) | Corridor B-Wing | ENTRY | GRANTED. 2026-10-14 22:16:02 | KV-209 (David Kowalski) | Lab Room B-2 | ENTRY | GRANTED. 2026-10-15 08:11:34 | KV-104 (Dr. Elena Vance) | Vault B-4 (Cleanroom) | ENTRY | GRANTED — Discovery entry. 2026-10-15 08:19:03 | KV-007 (Priya Nair) | Vault B-4 (Cleanroom) | ENTRY | GRANTED — Security response walkthrough.',
      },
    ],
  },
  {
    id: 'doc-investigation-summary',
    caseId: 'FQ-2026-001',
    name: 'Investigation_Summary.pdf',
    fileType: 'PDF',
    category: 'Case Summaries',
    status: 'Processed',
    uploadedAt: '2026-10-15T16:00:00Z',
    author: 'Priya Nair, Laboratory Security Coordinator',
    fileSizeBytes: 196608,
    pageCount: 2,
    summary:
      'Consolidated status brief prepared October 15, 2026 synthesizing findings across the incident report, witness statement, communications archive, and badge access log while outlining four open discrepancies.',
    isDemo: true,
    sections: [
      {
        id: 'is-5-1',
        page: 1,
        heading: 'Section 5.1 — Executive Overview',
        metadata: 'Compiled 2026-10-15 16:00 · Internal Compliance Review',
        content:
          'Across all reviewed demonstration records for October 14–15, 2026, the Helios-IV Optical Timing Core (KAP-HT4-019) remains unaccounted for following Dr. Elena Vance\'s discovery entry on October 15 at 08:11:34. Electronic access logs establish that the last granted Vault B-4 access prior to discovery occurred on October 14, 2026 between 21:24:31 and 21:33:50 using Badge KV-118 (assigned to Marcus Chen). That exit coincides chronologically with the 12-minute firmware reboot gap recorded on camera #C-04 (21:28–21:40).',
      },
      {
        id: 'is-5-2',
        page: 1,
        heading: 'Section 5.2 — Cross-Document Corroboration Matrix',
        metadata: 'Sources: IR, WS, CR, AL',
        content:
          'Three central facts are corroborated across multiple records: (1) All five case documents reference October 14, 2026 as the core incident date and October 15, 2026 as the discovery date; (2) Marcus Chen\'s 21:08 SMS stating he was returning for rack checks and a calibration cable aligns with Badge KV-118 entering at 21:14:22 and exiting the lobby at 21:48:19, as well as Kowalski\'s stairwell sighting at roughly 21:45; (3) Dr. Owen Halstead\'s morning email confirms Transfer Form TF-88 was never submitted as a signed copy, matching the conditional authorization in his October 14 14:22 email.',
      },
      {
        id: 'is-5-3',
        page: 2,
        heading: 'Section 5.3 — Open Discrepancies and Next Procedural Steps',
        metadata: 'Non-Conclusive Review · Additional Verification Pending',
        content:
          'Four unresolved points prevent drawing any final conclusion: (a) David Kowalski\'s rolling-cart timing differs between the preliminary Incident Report ("around 21:30 near Vault B-4") and his signed Witness Statement ("22:05–22:15 outside Lab Room B-2"); (b) Badge KV-104 (Dr. Elena Vance) logged a DENIED entry attempt at East Loading Dock B at 21:36:14 despite her 20:54 SMS citing transit delays—clock drift, duplicate credential use, or an undocumented return have not been ruled out; (c) the user account that scheduled camera #C-04\'s 21:28–21:40 firmware patch is missing from IT-4491; and (d) Chamber C-2 physical inventory inspection has not yet been documented. Available records do not establish wrongdoing or intent by any individual.',
      },
    ],
  },
];

export const INITIAL_GRAPH_NODES: GraphNode[] = [
  // Documents
  { id: 'doc-incident-report', label: 'Incident_Report.pdf', type: 'document', description: 'Official intake report filed Oct 15, 2026 covering Vault B-4 discovery and camera #C-04 gap.', sourceDocIds: ['doc-incident-report'], status: 'documented' },
  { id: 'doc-witness-statement', label: 'Witness_Statement.pdf', type: 'document', description: 'Signed interview of David Kowalski revising cart timing to 22:05–22:15 outside Lab Room B-2.', sourceDocIds: ['doc-witness-statement'], status: 'documented' },
  { id: 'doc-comm-records', label: 'Digital_Communication_Records.pdf', type: 'document', description: 'Slack archive, Halstead conditional approval email, evening SMS log, and IT-4491 ticket.', sourceDocIds: ['doc-comm-records'], status: 'documented' },
  { id: 'doc-access-log', label: 'Access_Activity_Log.csv', type: 'document', description: '14 electronic badge events across Building B zones from Oct 14 17:38 to Oct 15 08:19.', sourceDocIds: ['doc-access-log'], status: 'documented' },
  { id: 'doc-investigation-summary', label: 'Investigation_Summary.pdf', type: 'document', description: 'Synthesized Oct 15 compliance brief highlighting corroboration and 4 open discrepancies.', sourceDocIds: ['doc-investigation-summary'], status: 'documented' },

  // People
  { id: 'person-vance', label: 'Dr. Elena Vance', type: 'person', description: 'Principal Optics Researcher (KV-104). Logged 17:40 visual check, 20:54 transit SMS, unexplained 21:36 denied dock swipe, and 08:11 Oct 15 discovery.', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'discrepancy' },
  { id: 'person-chen', label: 'Marcus Chen', type: 'person', description: 'Senior Systems Engineer (KV-118). Requested Chamber C-2 transfer; last granted Vault B-4 access (21:24–21:33); sighted near stairwell ~21:45.', sourceDocIds: ['doc-witness-statement', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'documented' },
  { id: 'person-nair', label: 'Priya Nair', type: 'person', description: 'Security Coordinator (KV-007). Filed Incident Report, interviewed Kowalski, received IT-4491 patch notice, and drafted Summary.', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'documented' },
  { id: 'person-kowalski', label: 'David Kowalski', type: 'person', description: 'Night-Shift Technician (KV-209). Clarified rolling cart sighting outside Lab B-2 occurred 22:05–22:15 rather than ~21:30.', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-access-log', 'doc-investigation-summary'], status: 'discrepancy' },
  { id: 'person-halstead', label: 'Dr. Owen Halstead', type: 'person', description: 'Advisory Compliance Director (KV-EXT-12). Gave conditional email approval pending signed Form TF-88; never received signed copy.', sourceDocIds: ['doc-comm-records', 'doc-investigation-summary'], status: 'documented' },

  // Dates
  { id: 'date-oct14', label: '2026-10-14', type: 'date', description: 'Primary incident date referenced across all five preloaded documents.', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'documented' },
  { id: 'date-oct15', label: '2026-10-15', type: 'date', description: 'Discovery and reporting date (08:11 entry, 08:15 alert, 09:42 report, 16:00 summary).', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'documented' },

  // Events & Facts
  { id: 'event-vault-access', label: 'Vault B-4 Access (21:24–21:33)', type: 'event', description: 'Last granted entry to Vault B-4 prior to Oct 15 discovery using Badge KV-118 (9m 19s duration).', sourceDocIds: ['doc-access-log', 'doc-investigation-summary'], status: 'documented' },
  { id: 'event-camera-gap', label: 'Camera #C-04 Gap (21:28–21:40)', type: 'event', description: '12-minute offline interval attributed to firmware patch IT-4491; initiator account absent.', sourceDocIds: ['doc-incident-report', 'doc-comm-records', 'doc-access-log', 'doc-investigation-summary'], status: 'unverified' },
  { id: 'event-dock-denied', label: 'KV-104 Denied Dock Swipe (21:36)', type: 'event', description: 'Denied East Loading Dock B badge read conflicts with 20:54 SMS claiming transit delay.', sourceDocIds: ['doc-access-log', 'doc-comm-records', 'doc-investigation-summary'], status: 'discrepancy' },
  { id: 'event-cart-timing', label: 'Cart Sighting Discrepancy', type: 'fact', description: 'Preliminary intake cites ~21:30 near Vault B-4; signed statement confirms 22:05–22:15 outside Lab Room B-2.', sourceDocIds: ['doc-incident-report', 'doc-witness-statement', 'doc-access-log', 'doc-investigation-summary'], status: 'discrepancy' },
  { id: 'fact-tf88', label: 'Unsigned Form TF-88', type: 'fact', description: 'Conditional approval required signed Transfer Form TF-88; compliance folder shows no signed copy by Oct 15 09:05.', sourceDocIds: ['doc-comm-records', 'doc-incident-report', 'doc-investigation-summary'], status: 'documented' },
];

export const INITIAL_GRAPH_EDGES: GraphEdge[] = [
  // Incident Date Links
  { id: 'e1', source: 'doc-incident-report', target: 'date-oct14', relation: 'references date', classification: 'documented', evidenceNote: 'Last inventory 17:40 and overnight window on Oct 14, 2026.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-1', page: 1 },
  { id: 'e2', source: 'doc-witness-statement', target: 'date-oct14', relation: 'references date', classification: 'documented', evidenceNote: 'Witness patrol and stairwell sighting occurred Oct 14, 2026.', sourceDocId: 'doc-witness-statement', sectionId: 'ws-2-2', page: 1 },
  { id: 'e3', source: 'doc-comm-records', target: 'date-oct14', relation: 'references date', classification: 'documented', evidenceNote: 'Conditional email, evening SMS log, and patch ticket dated Oct 14.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-3', page: 2 },
  { id: 'e4', source: 'doc-access-log', target: 'date-oct14', relation: 'references date', classification: 'documented', evidenceNote: '12 of 14 badge events occurred on Oct 14, 2026.', sourceDocId: 'doc-access-log', sectionId: 'al-4-2', page: 1 },
  { id: 'e5', source: 'doc-investigation-summary', target: 'date-oct14', relation: 'references date', classification: 'documented', evidenceNote: 'Summary correlates Oct 14 overnight events across all sources.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-2', page: 1 },

  // Discovery Date Links
  { id: 'e6', source: 'doc-incident-report', target: 'date-oct15', relation: 'filed on', classification: 'documented', evidenceNote: 'Discovery at 08:15 and intake report filed 09:42 Oct 15.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-2', page: 2 },
  { id: 'e7', source: 'doc-investigation-summary', target: 'date-oct15', relation: 'compiled on', classification: 'documented', evidenceNote: 'Summary issued at 16:00 Oct 15, 2026.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-1', page: 1 },

  // Vault B-4 Access
  { id: 'e8', source: 'person-chen', target: 'event-vault-access', relation: 'badge KV-118 logged', classification: 'documented', evidenceNote: 'Entered 21:24:31, exited 21:33:50 (9m 19s inside Vault B-4).', sourceDocId: 'doc-access-log', sectionId: 'al-4-2', page: 1 },
  { id: 'e9', source: 'event-vault-access', target: 'doc-access-log', relation: 'recorded in', classification: 'documented', evidenceNote: 'Source electronic badge export row 6–7.', sourceDocId: 'doc-access-log', sectionId: 'al-4-2', page: 1 },
  { id: 'e10', source: 'event-vault-access', target: 'event-camera-gap', relation: 'overlaps timeframe', classification: 'cross-reference', evidenceNote: 'KV-118 exited Vault B-4 at 21:33:50 inside camera #C-04 offline window 21:28–21:40.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-1', page: 1 },

  // Camera gap
  { id: 'e11', source: 'event-camera-gap', target: 'doc-incident-report', relation: 'noted in', classification: 'documented', evidenceNote: 'Incident Report flags 12-minute gap 21:28–21:40.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-3', page: 2 },
  { id: 'e12', source: 'event-camera-gap', target: 'doc-comm-records', relation: 'ticket IT-4491', classification: 'cross-reference', evidenceNote: 'Auto-ticket sent 22:41 to Priya Nair confirming firmware patch window.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-3', page: 2 },
  { id: 'e13', source: 'person-nair', target: 'event-camera-gap', relation: 'notified via ticket', classification: 'documented', evidenceNote: 'IT-4491 notification addressed to Priya Nair.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-3', page: 2 },

  // Denied dock swipe discrepancy
  { id: 'e14', source: 'person-vance', target: 'event-dock-denied', relation: 'badge KV-104 denied', classification: 'discrepancy', evidenceNote: 'Denied East Loading Dock B entry at 21:36:14 conflicts with 20:54 transit SMS.', sourceDocId: 'doc-access-log', sectionId: 'al-4-2', page: 1 },
  { id: 'e15', source: 'event-dock-denied', target: 'doc-comm-records', relation: 'contrasts 20:54 SMS', classification: 'discrepancy', evidenceNote: 'Dr. Vance texted at 20:54 that she was delayed on transit.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-3', page: 2 },
  { id: 'e16', source: 'event-dock-denied', target: 'doc-investigation-summary', relation: 'flagged unresolved', classification: 'discrepancy', evidenceNote: 'Summary notes clock drift, duplicate badge, or unlogged return not ruled out.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-3', page: 2 },

  // Cart timing discrepancy
  { id: 'e17', source: 'person-kowalski', target: 'event-cart-timing', relation: 'revised statement', classification: 'discrepancy', evidenceNote: 'Kowalski clarified tablet log shows B-Wing entry after 22:05, not ~21:30.', sourceDocId: 'doc-witness-statement', sectionId: 'ws-2-2', page: 1 },
  { id: 'e18', source: 'event-cart-timing', target: 'doc-incident-report', relation: 'preliminary ~21:30', classification: 'discrepancy', evidenceNote: 'Initial report cited around 21:30 near Vault B-4.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-3', page: 2 },
  { id: 'e19', source: 'event-cart-timing', target: 'doc-witness-statement', relation: 'signed 22:05–22:15', classification: 'discrepancy', evidenceNote: 'Signed statement cites 22:05–22:15 outside Lab Room B-2.', sourceDocId: 'doc-witness-statement', sectionId: 'ws-2-2', page: 1 },
  { id: 'e20', source: 'event-cart-timing', target: 'doc-access-log', relation: 'aligned to 22:08', classification: 'cross-reference', evidenceNote: 'KV-209 Corridor B-Wing entry logged at 22:08:41.', sourceDocId: 'doc-access-log', sectionId: 'al-4-3', page: 1 },

  // Form TF-88
  { id: 'e21', source: 'person-halstead', target: 'fact-tf88', relation: 'required execution', classification: 'documented', evidenceNote: 'Conditional clearance email required signed Form TF-88 before removal.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-2', page: 2 },
  { id: 'e22', source: 'person-chen', target: 'fact-tf88', relation: 'referenced in SMS', classification: 'cross-reference', evidenceNote: '21:08 SMS stated core would not be removed without signed TF-88.', sourceDocId: 'doc-comm-records', sectionId: 'cr-3-3', page: 2 },
  { id: 'e23', source: 'fact-tf88', target: 'doc-investigation-summary', relation: 'listed as open item', classification: 'documented', evidenceNote: 'Compliance folder missing signed copy as of Oct 15 09:05.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-2', page: 1 },

  // People cross-refs
  { id: 'e24', source: 'person-vance', target: 'doc-incident-report', relation: 'reported missing', classification: 'documented', evidenceNote: 'Performed 17:40 check and reported absence at 08:15 Oct 15.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-2', page: 2 },
  { id: 'e25', source: 'person-nair', target: 'doc-incident-report', relation: 'authored', classification: 'documented', evidenceNote: 'Filed IR-2026-1015-B4.', sourceDocId: 'doc-incident-report', sectionId: 'ir-1-1', page: 1 },
  { id: 'e26', source: 'person-nair', target: 'doc-investigation-summary', relation: 'authored', classification: 'documented', evidenceNote: 'Compiled Investigation Summary at 16:00 Oct 15.', sourceDocId: 'doc-investigation-summary', sectionId: 'is-5-1', page: 1 },
];

export const SAMPLE_QUESTIONS: string[] = [
  'Which documents mention the same incident date?',
  "What information is available about the prototype's last recorded access?",
  'Which people are mentioned across multiple documents?',
  'What events are documented in chronological order?',
  'Are there inconsistencies between the witness statement and the incident report?',
  'Which documents support the current investigation summary?',
];

export const INITIAL_QUERY_HISTORY: QueryAnswer[] = [
  {
    id: 'seed-q-1',
    caseId: 'FQ-2026-001',
    question: "What information is available about the prototype's last recorded access?",
    askedAt: '2026-10-15T16:18:00Z',
    engine: 'keyword-fallback',
    engineNote: 'Pre-indexed demonstration query verified against case FQ-2026-001 source records.',
    sufficientEvidence: true,
    confidenceLevel: 'High',
    answer:
      'Based on the available demonstration records, the last confirmed visual inventory of the Helios-IV Optical Timing Core (KAP-HT4-019) inside Vault B-4 was signed off by Dr. Elena Vance (Badge KV-104) on October 14, 2026 at 17:40 [C1]. Electronic access logs show that the last granted Vault B-4 access prior to the October 15 discovery occurred between 21:24:31 and 21:33:50 on October 14, 2026 using Badge KV-118, assigned to Marcus Chen [C2]. The next recorded granted entry to Vault B-4 was Dr. Vance\'s discovery entry on October 15, 2026 at 08:11:34 [C3]. Separately, Badge KV-104 recorded a DENIED entry attempt at East Loading Dock B at 21:36:14 on October 14 [C2], which remains unreconciled. These records establish badge activity only and do not establish who removed the unit.',
    documentedFacts: [
      'Dr. Elena Vance signed off the last confirmed visual inventory inside Vault B-4 at 17:40 on October 14, 2026 [C1].',
      'Badge KV-118 (Marcus Chen) logged a granted Vault B-4 entry at 21:24:31 and exit at 21:33:50 on October 14, 2026 (9 min 19 sec duration) [C2].',
      'Marcus Chen sent an SMS at 21:08 stating he was returning briefly for rack power and a calibration cable without removing the core [C4].',
      'The 21:33:50 Vault B-4 exit overlaps the 21:28–21:40 offline patch window on camera #C-04 [C2, C5].',
      'Dr. Vance discovered the cradle empty after entering Vault B-4 at 08:11:34 on October 15, 2026 [C3].',
    ],
    interpretations: [
      'The overlap between Badge KV-118\'s exit and camera #C-04\'s maintenance window explains why corridor video does not confirm what was carried out of Vault B-4.',
      'Further verification of Chamber C-2, NTP clock alignment, and card-present audit logs is needed before drawing any conclusion.',
    ],
    conflicts: [
      {
        topic: 'Badge KV-104 Location on October 14 Evening',
        summary:
          'Dr. Vance texted at 20:54 that she was delayed on transit and could not check until the next day [C4], yet Badge KV-104 recorded a DENIED entry attempt at East Loading Dock B at 21:36:14 [C2]. The records do not determine whether this reflects clock drift, credential sharing/duplication, or an unmentioned return.',
        citationIds: ['C2', 'C4'],
      },
    ],
    citations: [
      {
        citationId: 'C1',
        docId: 'doc-incident-report',
        docName: 'Incident_Report.pdf',
        page: 1,
        sectionId: 'ir-1-1',
        sectionHeading: 'Section 1.1 — Case Intake and Asset Identification',
        quote:
          'The last confirmed visual inventory of KAP-HT4-019 inside Vault B-4 was signed off by Dr. Elena Vance (Badge KV-104) on October 14, 2026 at 17:40 prior to end-of-shift lockdown.',
        relevanceNote: 'Establishes last verified physical sighting of the prototype.',
      },
      {
        citationId: 'C2',
        docId: 'doc-access-log',
        docName: 'Access_Activity_Log.csv',
        page: 1,
        sectionId: 'al-4-2',
        sectionHeading: 'Section 4.2 — Late-Evening Access Window (21:14–21:48)',
        quote:
          '2026-10-14 21:24:31 | KV-118 (Marcus Chen) | Vault B-4 (Cleanroom) | ENTRY | GRANTED — Last recorded granted Vault B-4 entry on October 14, 2026. 2026-10-14 21:33:50 | KV-118 (Marcus Chen) | Vault B-4 (Cleanroom) | EXIT | GRANTED',
        relevanceNote: 'Primary electronic record of the final granted Vault B-4 access.',
      },
      {
        citationId: 'C3',
        docId: 'doc-access-log',
        docName: 'Access_Activity_Log.csv',
        page: 1,
        sectionId: 'al-4-3',
        sectionHeading: 'Section 4.3 — Maintenance Patrol & Morning Discovery (22:08–08:19)',
        quote:
          '2026-10-15 08:11:34 | KV-104 (Dr. Elena Vance) | Vault B-4 (Cleanroom) | ENTRY | GRANTED — Discovery entry.',
        relevanceNote: 'Marks the subsequent morning entry when the absence was discovered.',
      },
      {
        citationId: 'C4',
        docId: 'doc-comm-records',
        docName: 'Digital_Communication_Records.pdf',
        page: 2,
        sectionId: 'cr-3-3',
        sectionHeading: 'Section 3.3 — Evening SMS Exchange and Camera Patch Ticket',
        quote:
          '[SMS 2026-10-14 21:08] Marcus Chen to Dr. Elena Vance: "Going back in briefly to verify rack power and grab the calibration cable. Won\'t remove the core without Form TF-88 signed."',
        relevanceNote: 'Provides stated context for Marcus Chen\'s evening return.',
      },
      {
        citationId: 'C5',
        docId: 'doc-investigation-summary',
        docName: 'Investigation_Summary.pdf',
        page: 1,
        sectionId: 'is-5-1',
        sectionHeading: 'Section 5.1 — Executive Overview',
        quote:
          'That exit coincides chronologically with the 12-minute firmware reboot gap recorded on camera #C-04 (21:28–21:40).',
        relevanceNote: 'Cross-references badge exit timestamp with camera downtime.',
      },
    ],
    retrievedChunkCount: 5,
    documentsSearched: 5,
    suggestedFollowUps: [
      'Are there inconsistencies between the witness statement and the incident report?',
      'What events are documented in chronological order?',
    ],
  },
  {
    id: 'seed-q-2',
    caseId: 'FQ-2026-001',
    question: 'Are there inconsistencies between the witness statement and the incident report?',
    askedAt: '2026-10-15T16:45:00Z',
    engine: 'keyword-fallback',
    engineNote: 'Pre-indexed demonstration query verified against case FQ-2026-001 source records.',
    sufficientEvidence: true,
    confidenceLevel: 'High',
    answer:
      'Yes. Two specific factual discrepancies appear between Incident_Report.pdf and the signed Witness_Statement.pdf regarding David Kowalski\'s observation of a rolling utility cart on October 14, 2026: (1) Timing — the Incident Report records a preliminary verbal reference of "around 21:30" [C1], whereas Kowalski\'s signed statement clarifies he entered Corridor B-Wing between 22:05 and 22:15 [C2], which aligns with his 22:08:41 badge swipe [C3]; and (2) Location — the Incident Report describes the cart as "near Vault B-4" [C1], while the signed statement specifies an insulated grey transport case "outside Lab Room B-2—not directly inside Vault B-4" [C2]. Both records remain open for verification and neither source is automatically invalidated.',
    documentedFacts: [
      'Incident_Report.pdf notes Kowalski preliminarily mentioned hearing a rolling cart near Vault B-4 around 21:30 on October 14 [C1].',
      'Witness_Statement.pdf clarifies Kowalski checked his work-order tablet and entered Corridor B-Wing between 22:05 and 22:15 [C2].',
      'Access_Activity_Log.csv corroborates Badge KV-209 entering Corridor B-Wing at 22:08:41 and Lab Room B-2 at 22:16:02 [C3].',
    ],
    interpretations: [
      'The signed statement explicitly attributes the 21:30 figure to confusing the condenser check with an earlier boiler-room round, though independent work-order tablet export logs are not included in the current case file.',
    ],
    conflicts: [
      {
        topic: 'Rolling Cart Observation Time (~21:30 vs 22:05–22:15)',
        summary:
          'Incident_Report.pdf Section 1.3 cites "around 21:30" near Vault B-4 [C1], while Witness_Statement.pdf Section 2.2 states 22:05–22:15 outside Lab Room B-2 [C2].',
        citationIds: ['C1', 'C2', 'C3'],
      },
    ],
    citations: [
      {
        citationId: 'C1',
        docId: 'doc-incident-report',
        docName: 'Incident_Report.pdf',
        page: 2,
        sectionId: 'ir-1-3',
        sectionHeading: 'Section 1.3 — Preliminary Facility and Camera Observations',
        quote:
          'Kowalski preliminarily mentioned hearing a rolling utility cart near Vault B-4 at around 21:30 on October 14, 2026.',
        relevanceNote: 'Contains the earlier verbal estimate cited at intake.',
      },
      {
        citationId: 'C2',
        docId: 'doc-witness-statement',
        docName: 'Witness_Statement.pdf',
        page: 1,
        sectionId: 'ws-2-2',
        sectionHeading: 'Section 2.2 — Utility Cart Timing and Corridor Observation',
        quote:
          'confirmed via his work-order tablet that he entered B-Wing after 22:05. Outside Lab Room B-2—not directly inside Vault B-4—he observed an insulated grey transport case resting on a rolling utility cart.',
        relevanceNote: 'Revises both time window and physical location of the rolling cart.',
      },
      {
        citationId: 'C3',
        docId: 'doc-access-log',
        docName: 'Access_Activity_Log.csv',
        page: 1,
        sectionId: 'al-4-3',
        sectionHeading: 'Section 4.3 — Maintenance Patrol & Morning Discovery (22:08–08:19)',
        quote:
          '2026-10-14 22:08:41 | KV-209 (David Kowalski) | Corridor B-Wing | ENTRY | GRANTED. 2026-10-14 22:16:02 | KV-209 (David Kowalski) | Lab Room B-2 | ENTRY | GRANTED.',
        relevanceNote: 'Provides timestamp corroboration for Kowalski\'s revised window.',
      },
    ],
    retrievedChunkCount: 4,
    documentsSearched: 5,
    suggestedFollowUps: [
      'Which documents mention the same incident date?',
      'Which people are mentioned across multiple documents?',
    ],
  },
];

export const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: 'act-1',
    timestamp: '2026-10-15T16:45:00Z',
    type: 'query',
    title: 'Discrepancy check completed',
    detail: 'Compared Witness_Statement.pdf against Incident_Report.pdf (3 citations linked)',
    queryId: 'seed-q-2',
  },
  {
    id: 'act-2',
    timestamp: '2026-10-15T16:18:00Z',
    type: 'query',
    title: 'Access timeline queried',
    detail: "Examined prototype KAP-HT4-019's last recorded Vault B-4 access (5 citations linked)",
    queryId: 'seed-q-1',
  },
  {
    id: 'act-3',
    timestamp: '2026-10-15T16:00:00Z',
    type: 'upload',
    title: 'Investigation_Summary.pdf indexed',
    detail: '2 pages · 3 sections parsed for cross-evidence retrieval',
    docId: 'doc-investigation-summary',
  },
  {
    id: 'act-4',
    timestamp: '2026-10-15T14:05:00Z',
    type: 'upload',
    title: 'Access_Activity_Log.csv indexed',
    detail: '14 electronic badge events structured into 3 time-window sections',
    docId: 'doc-access-log',
  },
  {
    id: 'act-5',
    timestamp: '2026-10-15T13:18:00Z',
    type: 'review',
    title: 'Digital_Communication_Records.pdf indexed',
    detail: '3 pages · 4 sections including IT-4491 camera patch notice',
    docId: 'doc-comm-records',
  },
];

export const TIMELINE_EVENTS = [
  {
    date: 'Oct 13, 16:12',
    label: 'Transfer requested',
    detail: 'Marcus Chen requests overnight Chamber C-2 move in #helios-calibration.',
    docId: 'doc-comm-records',
    sectionId: 'cr-3-1',
    type: 'communication' as const,
  },
  {
    date: 'Oct 14, 14:22',
    label: 'Conditional approval',
    detail: 'Dr. Halstead emails conditional approval pending signed Form TF-88.',
    docId: 'doc-comm-records',
    sectionId: 'cr-3-2',
    type: 'communication' as const,
  },
  {
    date: 'Oct 14, 17:40',
    label: 'Last visual check',
    detail: 'Dr. Vance logs KAP-HT4-019 in Vault B-4; exits campus at 17:44.',
    docId: 'doc-incident-report',
    sectionId: 'ir-1-1',
    type: 'access' as const,
  },
  {
    date: 'Oct 14, 21:08',
    label: 'Evening SMS exchange',
    detail: 'Chen replies he is returning for rack power and cable without moving core.',
    docId: 'doc-comm-records',
    sectionId: 'cr-3-3',
    type: 'communication' as const,
  },
  {
    date: 'Oct 14, 21:24–21:33',
    label: 'Vault B-4 access',
    detail: 'Badge KV-118 logs final granted Vault B-4 entry/exit (9m 19s).',
    docId: 'doc-access-log',
    sectionId: 'al-4-2',
    type: 'critical' as const,
  },
  {
    date: 'Oct 14, 21:28–21:40',
    label: 'Camera #C-04 gap',
    detail: '12-minute offline firmware patch overlaps Vault exit and dock swipe.',
    docId: 'doc-comm-records',
    sectionId: 'cr-3-3',
    type: 'discrepancy' as const,
  },
  {
    date: 'Oct 14, 21:36:14',
    label: 'KV-104 denied dock',
    detail: 'Unexplained denied East Loading Dock B read during reported transit delay.',
    docId: 'doc-access-log',
    sectionId: 'al-4-2',
    type: 'discrepancy' as const,
  },
  {
    date: 'Oct 14, 22:08–22:16',
    label: 'Cart observation',
    detail: 'Kowalski enters B-Wing; notes grey case on cart outside Lab B-2.',
    docId: 'doc-witness-statement',
    sectionId: 'ws-2-2',
    type: 'access' as const,
  },
  {
    date: 'Oct 15, 08:11–08:15',
    label: 'Absence discovered',
    detail: 'Dr. Vance enters Vault B-4, finds cradle empty, notifies Priya Nair.',
    docId: 'doc-incident-report',
    sectionId: 'ir-1-2',
    type: 'critical' as const,
  },
];
