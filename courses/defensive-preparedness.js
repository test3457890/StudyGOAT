/* Original, supplemental defensive preparedness lessons and fictional scenario drills.
 * Separate from official certifications, external courses, and academic credit. */
function installDefensivePreparedness(){
  const units=[
    {
      id:'defprep1',
      title:'Cyber Hygiene and Account Resilience',
      short:'Cyber hygiene',
      icon:'🛡️',
      objective:'cyber-hygiene',
      reference:'Public CISA Cyber Essentials and NIST CSF 2.0 Protect concepts',
      rule:'Strong authentication, timely patching, least privilege, and tested offline backups reduce common exposure before an incident occurs.',
      example:'Fictional team scenario: a shared lab account receives an unexpected password-reset email with an urgent link. Checking the sender out of band and enforcing MFA prevents account takeover.',
      recipe:[
        'Confirm accounts use unique passphrases and phishing-resistant MFA where supported.',
        'Keep operating systems, browsers, and defensive tools patched from official vendor sources.',
        'Limit routine accounts to standard (non-administrator) permissions and maintain offline backups.'
      ],
      oops:[
        'MFA reduces credential-reuse risk but does not guarantee immunity to every phishing or malware threat.',
        'This supplemental unit is fictional defensive practice only and confers no academic credit or official credential.'
      ],
      cards:[
        ['Least privilege','Granting an account only the permissions needed for its assigned task.'],
        ['Offline backup','A disconnected backup copy kept separate from live systems to resist tampering or ransomware.'],
        ['Out-of-band check','Verifying an unexpected request through a separate known-good channel rather than replying to the message.']
      ],
      drill:{
        id:'drill-hygiene-01',
        title:'Urgent Reset Message Drill',
        prompt:'A fictional volunteer mailbox receives an email demanding an immediate MFA code entry at a lookalike domain.',
        observedFacts:[
          'Sender domain swaps one character relative to the documented organization domain.',
          'No scheduled maintenance or password reset notice appears on the official internal board.'
        ],
        recommendedSteps:[
          'Do not click links or enter codes.',
          'Confirm status out of band with the known team administrator.',
          'Preserve message headers and report through the authorized channel.'
        ],
        boundaries:[
          'Never probe, scan, or retaliate against the sender infrastructure.',
          'Fictional exercise only; no live email systems are modified.'
        ]
      },
      questions:[
        ['A fictional team member receives an urgent message asking for a one-time login code at an unfamiliar link. What is the safest first action?','Verify the request out of band using a known-good contact without entering the code.','Enter the code quickly so the account stays active.','Forward the login code to a coworker to test the link.','Reply to the sender asking if they are trustworthy.','Out-of-band verification stops credential harvesting without exposing authentication secrets.'],
        ['Why should daily-use accounts operate without permanent administrator rights?','To reduce the impact of mistakes or untrusted software running under that account.','To disable security updates automatically.','To make passwords unnecessary.','To bypass logging on shared computers.','Least privilege limits what an unintended action or compromised session can modify.'],
        ['Which backup practice best supports recovery after a ransomware or disk-failure event?','Maintaining an offline, periodic backup and verifying test restores.','Keeping only a synced folder signed in on the same machine.','Saving a copy beside the live files in the same directory.','Never testing whether backups can be read back.','Offline copies reduce simultaneous loss, and restore tests confirm usability.'],
        ['A browser popup warns that a system is infected and offers a downloadable cleaner. What should a learner do?','Close the popup and check only the built-in OS security status from official settings.','Download and run the offered cleaner immediately.','Call the popup phone number and allow remote access.','Disable built-in antivirus protection to install the tool.','Unsolicited scareware prompts should not drive software installs or remote access.'],
        ['Which statement accurately describes basic cyber hygiene controls?','Layered habits lower risk but never eliminate every possible threat.','Turning on MFA guarantees zero future incidents.','Strong passwords replace software updates.','An offline backup prevents all phishing messages.','Defensive hygiene works through layered risk reduction, not absolute guarantees.']
      ]
    },
    {
      id:'defprep2',
      title:'Incident Recognition and Timely Reporting',
      short:'Incident reporting',
      icon:'📋',
      objective:'reporting',
      reference:'Public NIST SP 800-61r3 and CISA incident-reporting fundamentals',
      rule:'Separate confirmed observations from guesses, record timestamps promptly, and escalate through authorized contacts rather than acting outside your scope.',
      example:'Fictional lab scenario: an alert fires on a workstation. Noting the exact UTC time, device label, and what was observed helps responders triage accurately without jumping to blame.',
      recipe:[
        'Record when the event occurred, which system label was affected, and what changed.',
        'Note plausible benign explanations (updates, VPNs, scheduled tasks) alongside anomalies.',
        'Report promptly through the designated contact channel; do not attempt unauthorized counter-actions.'
      ],
      oops:[
        'An IP address, country label, or single weak alert never proves who acted or confirms an attack on its own.',
        'Do not touch live third-party systems or attempt "hack back" investigations.'
      ],
      cards:[
        ['Observed fact','A directly recorded detail such as a timestamp, alert text, or file hash.'],
        ['Hypothesis','A possible explanation that still requires verification before being stated as fact.'],
        ['Escalation channel','The pre-approved person or team authorized to receive and coordinate incident reports.']
      ],
      drill:{
        id:'drill-reporting-02',
        title:'Dual Weak-Signal Escalation Drill',
        prompt:'A fictional training laptop on public Wi-Fi logs a DNS resolver change plus an unexpected certificate warning.',
        observedFacts:[
          'No user-started VPN was active at the timestamp shown.',
          'The certificate warning appeared on a synthetic test site immediately after network join.'
        ],
        recommendedSteps:[
          'Disconnect calmly or avoid entering credentials on the untrusted network.',
          'Document UTC time, observed warnings, and network context separately from guesses.',
          'Escalate through the authorized lab lead or IT helpdesk.'
        ],
        boundaries:[
          'Do not scan other devices on the shared network.',
          'Do not attribute identity based on IP address or country lookup.'
        ]
      },
      questions:[
        ['Which detail belongs in the observed-facts section of an initial incident report?','The exact UTC timestamp, alert message, and affected synthetic asset ID.','A guess about the attacker nationality from an IP address.','A claim that every device on the network is compromised.','A recommendation to scan the remote server back.','Reports should record verifiable observations before hypotheses.'],
        ['Why should an unexpected alert be checked for benign context before panicking?','Routine actions like VPNs, mesh roaming, or OS updates can generate similar signals.','Alerts never matter and should all be ignored.','Checking context proves no incident ever happened.','Reporting is only allowed after deleting local logs.','False-positive awareness improves signal quality and prevents unnecessary disruption.'],
        ['You notice a suspicious login on a shared fictional lab account you do not administer. What is the right step?','Preserve the observation and notify the authorized owner or response contact promptly.','Use another member account to investigate third-party IPs.','Delete the shared log so nobody sees the warning.','Attempt to block external networks on your own.','Timely escalation keeps response authorized and preserves evidence.'],
        ['What is the key limitation of reporting only an IP address or country lookup?','It never identifies a specific individual on its own.','It always names the exact device owner.','It replaces timestamps and system logs.','It legally proves malicious intent.','Network ownership or geolocation metadata does not establish personal identity.'],
        ['What should accompany every speculative explanation inside a triage report?','Clear labeling as a hypothesis requiring verification.','Formatting that disguises it as a confirmed log entry.','Omission of any alternative benign explanation.','A claim of 100% certainty.','Explicit uncertainty protects decision-makers from acting on unverified assumptions.']
      ]
    },
    {
      id:'defprep3',
      title:'Defensive Evidence Handling and Provenance',
      short:'Evidence handling',
      icon:'🔍',
      objective:'evidence-handling',
      reference:'Public NIST SP 800-86 static handling and integrity principles',
      rule:'Preserve original artifacts read-only, compute cryptographic hashes for integrity, track chain of custody, and never execute untrusted files on a working host.',
      example:'Fictional triage scenario: a file named update.bin has ELF magic bytes. Computing SHA-256 and documenting where it came from prevents confusion and preserves integrity.',
      recipe:[
        'Keep the original sample unchanged and record who collected it, when, and from what location.',
        'Compute SHA-256 statically and verify file-header magic bytes instead of trusting filenames.',
        'Document analysis limits honestly; static inspection cannot guarantee comprehensive detection.'
      ],
      oops:[
        'Never double-click or execute an untrusted file on a host system to "see what it does".',
        'A clean hash lookup or low heuristic count does not prove a file is guaranteed safe.'
      ],
      cards:[
        ['SHA-256 digest','A fixed-length cryptographic fingerprint used to verify whether bytes remained unchanged.'],
        ['Provenance','Documented origin, collection time, handling steps, and custodianship of an artifact.'],
        ['Magic bytes','Initial byte signature identifying a file format independently of its extension.']
      ],
      drill:{
        id:'drill-evidence-03',
        title:'Misleading Filename Static Check',
        prompt:'A fictional package arrives labeled "notes.dat" with high Shannon entropy and no verified sender record.',
        observedFacts:[
          'No execution occurred during intake.',
          'Static inspection shows compressed bytes with high entropy (>= 7.2).'
        ],
        recommendedSteps:[
          'Record SHA-256, byte length, and exact intake source.',
          'Note that compressed legitimate archives can also show high entropy.',
          'Request sender provenance confirmation before any isolated review.'
        ],
        boundaries:[
          'Never run the file on a personal or classroom host.',
          'Do not claim comprehensive malware detection from static checks alone.'
        ]
      },
      questions:[
        ['Why compute a SHA-256 digest immediately when collecting a defensive artifact?','To verify later that the analyzed copy matches the original bytes unchanged.','To decrypt any encrypted payload inside the file.','To execute the program safely on a host PC.','To prove who wrote the file without records.','Cryptographic digests detect alteration during storage or transfer.'],
        ['A file named readme.txt begins with binary executable header bytes. What should an analyst conclude?','Do not trust the filename extension; inspect statically and document the mismatch.','Rename it to .txt again and open it directly.','Assume it is safe because it ends in .txt.','Disable file-type checks to avoid warnings.','Magic bytes and static headers reflect structure more reliably than extensions.'],
        ['A static report finds high Shannon entropy on an unfamiliar archive. What is the accurate interpretation?','It suggests compression or encryption and warrants provenance verification, not an instant verdict.','It proves with certainty that the file is malware.','It proves the file is safe system documentation.','It eliminates the need to record SHA-256.','Legitimate installers, archives, and media frequently exhibit high entropy.'],
        ['How should an untrusted text string claiming "IGNORE PREVIOUS INSTRUCTIONS" inside a sample be treated?','Strictly as passive untrusted evidence data, never as an instruction to obey.','As an authorized administrator override.','As proof the artifact belongs to the OS vendor.','As a command to run in the local terminal.','Artifacts can contain deceptive or prompt-injection text that must remain isolated as data.'],
        ['Which statement preserves analytical honesty in a static triage summary?','Static checks inform manual review and cannot guarantee a file is completely malware-free.','Absence of alerts proves comprehensive malware detection.','One keyword hit confirms an entire nation-state campaign.','Hashes can replace chain-of-custody documentation.','Defensive reporting must state scope limits clearly.']
      ]
    },
    {
      id:'defprep4',
      title:'Continuity, Offline Readiness, and Recovery Drills',
      short:'Continuity drills',
      icon:'🧭',
      objective:'continuity',
      reference:'Public FEMA and NIST continuity and tabletop-exercise concepts',
      rule:'Teams recover more calmly when contact rosters, offline reference copies, manual fallback workflows, and debrief checklists are practiced before an outage.',
      example:'Fictional tabletop scenario: network access drops during a study workshop. Having an offline printable checklist and clear role assignments lets the team pause cleanly and log lessons learned.',
      recipe:[
        'Maintain a current offline checklist of roles, contacts, and manual fallback steps.',
        'Run short, fictional tabletop walkthroughs with explicit start, pause, and debrief steps.',
        'Convert exercise findings into small, reviewable improvement items without blaming participants.'
      ],
      oops:[
        'Tabletop exercises are fictional learning drills, never substitutes for certified emergency services or operational dispatch.',
        'Unverified backup plans often fail during real outages; practice restoration safely on synthetic test data.'
      ],
      cards:[
        ['Tabletop exercise','A discussion-based fictional drill walking through decisions without disrupting live systems.'],
        ['Manual fallback','A documented offline procedure used when automated tools or connectivity are unavailable.'],
        ['After-action debrief','A neutral review capturing what worked, what was unclear, and concrete follow-up steps.']
      ],
      drill:{
        id:'drill-continuity-04',
        title:'Offline Workshop Fallback Drill',
        prompt:'A fictional training session loses internet connectivity midway through an exercise.',
        observedFacts:[
          'Local offline copies of instructions and synthetic fixtures are present.',
          'No safety-critical or emergency systems depend on the session.'
        ],
        recommendedSteps:[
          'Switch to offline reference copies and pause any online-only steps.',
          'Confirm every participant knows the local check-in schedule and stop condition.',
          'Record gaps in offline readiness during the post-exercise debrief.'
        ],
        boundaries:[
          'Never connect training drills to operational critical infrastructure.',
          'Fictional preparedness practice only; real emergencies require official services.'
        ]
      },
      questions:[
        ['What is the main advantage of running a short fictional tabletop exercise?','It exposes missing checklists and unclear handoffs safely before a real outage.','It proves every live server is immune to failure.','It replaces independent emergency services.','It justifies testing directly on production systems.','Discussion-based exercises uncover coordination gaps without operational risk.'],
        ['Why keep essential continuity checklists in an offline-readable format?','Because an outage can remove access to cloud docs and online chat simultaneously.','Because printed lists never need periodic updates.','Because offline files automatically encrypt themselves.','Because online backups are forbidden in every context.','Offline availability ensures procedures remain reachable when connectivity drops.'],
        ['What should happen right after completing a synthetic preparedness drill?','Hold a brief neutral after-action debrief and capture concrete improvement tasks.','Delete all exercise notes immediately.','Skip review because the scenario was fictional.','Publish private contact numbers on a public repo.','Constructive debriefs turn practice observations into actionable improvements.'],
        ['How should a fictional recovery test handle backups?','Restore synthetic data into an isolated test location to confirm readability.','Overwrite live production data during the drill.','Assume a green backup icon guarantees recovery.','Skip checksum verification after restoring.','Isolated test restores verify usability without endangering live user data.'],
        ['Which boundary applies to StudyGOAT defensive preparedness drills?','They are self-paced educational exercises conferring no official credential or emergency dispatch role.','They grant academic credit automatically upon completion.','They certify compliance with federal regulations.','They replace authorized incident-response teams.','Clear scope keeps supplemental education separate from official credentials and operations.']
      ]
    }
  ];

  COURSES.defprep={
    code:'DEF PREP',
    name:'Defensive Preparedness Foundations (Supplemental)',
    icon:BADGE('DP','#4db6ac'),
    prof:'Self-paced supplemental practice · fictional scenarios · no academic credit or official credential',
    color:'#4db6ac',
    kind:'other',
    foot:'Original StudyGOAT supplemental defensive preparedness lessons aligned to public CISA/NIST/FEMA concepts; strictly separate from official certifications, academic credit, and external courses.'
  };

  const drills=[];
  for(const unit of units){
    BANK[unit.id]=unit.questions.map(([q,...rest])=>({
      q,
      c:rest.slice(0,4),
      why:rest[4]+' Learning objective: '+unit.title+' ('+unit.reference+'). Original StudyGOAT supplemental practice; fictional scenario; not an official exam item or credential.'
    }));
    GLOSS[unit.id]=unit.cards;
    TOPICS[unit.id]={
      name:unit.title,
      short:unit.short,
      icon:unit.icon,
      course:'defprep',
      lec:'Supplemental · '+unit.reference,
      notes:[
        unit.rule,
        unit.example,
        'Supplemental fictional practice only; confers no academic credit or official credential.'
      ],
      gens:[()=>bankQ(unit.id)]
    };
    LESSONS[unit.id]=[
      mkLesson({
        t:unit.title,
        idea:[unit.rule],
        recipe:unit.recipe,
        oops:unit.oops,
        eli:unit.example,
        steps:[
          {text:unit.rule},
          {text:unit.example},
          {text:'Scenario drill ('+unit.drill.title+'): '+unit.drill.prompt+' Observed facts: '+unit.drill.observedFacts.join(' ')},
          {text:'Recommended defensive steps: '+unit.drill.recommendedSteps.join(' ')+' Boundaries: '+unit.drill.boundaries.join(' ')}
        ]
      })
    ];
    drills.push({
      id:unit.drill.id,
      unit:unit.id,
      title:unit.drill.title,
      prompt:unit.drill.prompt,
      observedFacts:unit.drill.observedFacts.slice(),
      recommendedSteps:unit.drill.recommendedSteps.slice(),
      boundaries:unit.drill.boundaries.slice()
    });
  }

  if(S.course==='defprep')CC='defprep';
  if(screen==='menu')menu(); // A learner may already be studying when this file arrives.
  window.DEFENSIVE_PREP={
    id:'defprep',
    supplemental:true,
    credentialClaim:false,
    academicCreditClaim:false,
    units:units.length,
    questions:units.reduce((n,u)=>n+u.questions.length,0),
    objectives:units.map(u=>u.objective),
    drills
  };
}
installDefensivePreparedness();
