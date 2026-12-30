/* Technician picture guides adapted from the Ham Cram T1 and T5 prototypes. */
function installTechnicianVisuals({poolIsCurrent, stopPoolTimer, startDrill, poolFigure}) {
  const guides = {
    T1: {
      title: 'FCC rules',
      drill: ['T1A02', 'T1B04', 'T1C07', 'T1D02', 'T1E03', 'T1F02'],
      steps: [
        {
          title: 'Who makes the rules?',
          visual: [['FCC', 'Regulates amateur radio'], ['47 CFR Part 97', 'Amateur service rules']],
          idea: 'Think of the FCC as the referee for the U.S. Amateur Radio Service. It regulates the service and enforces its rules.',
          say: 'Who regulates amateur radio in the United States, and where are its rules?',
          notes: ['FCC regulates and enforces.', 'Amateur service rules are in 47 CFR Part 97.'],
          refs: 'T1A02'
        },
        {
          title: 'Band and frequency pairs',
          visual: [['6 meters', '52.525 MHz'], ['2 meters', '146.52 MHz']],
          idea: 'A band is a range of frequencies. The meter labels are shorthand for approximate wavelength, like a name for each neighborhood on the frequency dial.',
          say: 'Which of these two bands includes 146.52 MHz?',
          notes: ['52.525 MHz is in the 6-meter band.', '146.52 MHz is in the 2-meter band.'],
          refs: 'T1B03, T1B04'
        },
        {
          title: 'License classes',
          visual: [['Technician', 'First class'], ['General', 'Second class'], ['Amateur Extra', 'Highest class']],
          idea: 'The FCC currently issues new amateur operator licenses for these three classes.',
          say: 'Name the three classes, starting with Technician.',
          notes: ['Technician, General, Amateur Extra.', 'The question asks which classes the FCC issues today.'],
          refs: 'T1C01'
        },
        {
          title: 'The renewal window',
          visual: [['License issued', 'Normal term is 10 years'], ['90 days left', 'Renewal window opens'], ['Expiration', 'Check the expiration date']],
          idea: 'The license normally lasts ten years. Count backward from its expiration date to find when the renewal window opens.',
          say: 'How long is the normal license term? When can you request renewal?',
          notes: ['Normal term = 10 years.', 'You can request renewal up to 90 days before expiration.'],
          refs: 'T1C07, T1C08'
        },
        {
          title: 'Broadcasting',
          visual: [['Broadcasting', 'Intended for the general public'], ['Amateur station', 'Broadcasting is prohibited']],
          idea: 'Broadcasting means transmitting for reception by the general public. Part 97 permits certain one-way transmissions, including brief telecommand messages.',
          say: 'What does broadcasting mean, and what one-way example is allowed?',
          notes: ['Broadcasting is prohibited.', 'Telecommand is an example of a permitted one-way use.'],
          refs: 'T1D02'
        },
        {
          title: 'Control operator',
          visual: [['Station licensee', 'Designates the operator'], ['Control operator', 'Responsible for transmissions']],
          idea: 'Think of the station licensee as the person who names the driver and the control operator as the person responsible at the wheel. A transmitting station always needs a control operator, including under automatic control.',
          say: 'Who designates the control operator? Does automatic control still require one?',
          notes: ['The station licensee designates the control operator.', 'A station needs a control operator whenever it transmits.'],
          refs: 'T1E01, T1E03'
        },
        {
          title: 'Station identification',
          visual: [['During a communication', 'At least every 10 minutes'], ['At the end', 'Give your assigned call sign']],
          idea: 'A tactical name like “Race Headquarters” tells listeners your role. Use your assigned call sign for the required station identification.',
          say: 'When do you give your assigned call sign if you are using a tactical name?',
          notes: ['Give your assigned call sign at least every 10 minutes during a communication.', 'Give it again at the end of the communication.'],
          refs: 'T1F02'
        },
        {
          title: 'FCC inspections',
          visual: [['FCC representative', 'Requests inspection'], ['Station licensee', 'Makes station and records available']],
          idea: 'The station licensee must make both the station and its records available for inspection upon request by an FCC representative.',
          say: 'Who requests the inspection, and which two things must be available?',
          notes: ['Inspection is upon request by an FCC representative.', 'Both the station and its records must be available.'],
          refs: 'T1F01'
        }
      ]
    },
    T2: {
      title: 'Operating procedures',
      drill: ['T2A07', 'T2A08', 'T2B01', 'T2B02', 'T2C02', 'T2C09'],
      steps: [
        {
          title: 'Simplex and repeaters',
          visual: [['Simplex', 'Station A ↔ Station B on one frequency'], ['Repeater', 'Station A → repeater input → repeater output → Station B']],
          idea: 'A repeater listens on its input and retransmits on its output. The offset is the difference between those frequencies. With simplex, nearby stations can talk directly on one frequency.',
          say: 'Which repeater frequency does your radio transmit on? What does offset mean?',
          notes: ['Simplex uses one frequency directly.', 'Repeater offset = difference between input and output.'],
          refs: 'T2A07, T2A11, T2B09'
        },
        {
          title: 'Call anyone or call one station',
          visual: [['CQ', 'Call any station'], ['Directed call', 'Their call sign, then yours']],
          idea: 'For a general voice call, repeat CQ a few times, say “this is” and give your call sign. Then pause to listen. To call one station, give that station’s call sign followed by yours.',
          say: 'How would your call change if you knew exactly which station you wanted?',
          notes: ['CQ calls any station.', 'Target one station by using its call sign first.'],
          refs: 'T2A04, T2A06, T2A08'
        },
        {
          title: 'Repeater access and reverse',
          visual: [['CTCSS', 'An access tone sent with the signal'], ['Reverse', 'Listen on the repeater input']],
          idea: 'A repeater can use a low-frequency CTCSS tone to decide whether to open. The reverse setting lets you hear the other station directly on the repeater input. That can help you judge whether simplex would work.',
          say: 'Which tool helps open a repeater? Which one helps you check direct range?',
          notes: ['CTCSS is a tone for access.', 'Reverse listens to the input frequency.'],
          refs: 'T2B01, T2B02, T2B09'
        },
        {
          title: 'Digital repeater settings',
          visual: [['Color code', 'Access setting for the repeater'], ['Talkgroup', 'Selects a conversation group']],
          idea: 'With DMR, the repeater color code and the talkgroup serve different purposes. The color code helps the radio access the repeater. The talkgroup ID tells the system which conversation group you want.',
          say: 'Which setting is for repeater access? Which setting picks the group?',
          notes: ['DMR color code = repeater access.', 'DMR talkgroup ID = traffic for a group.'],
          refs: 'T2B07, T2B12, T2B14'
        },
        {
          title: 'Follow the net control station',
          flow: true,
          visual: [['Net control', 'Calls the net to order'], ['Stations', 'Check in when directed'], ['Messages', 'Pass traffic in order']],
          idea: 'Net control coordinates who transmits. On a directed net, wait for net control unless reporting an emergency. Formal messages exchanged by stations are called traffic.',
          say: 'What does net control do, and when can you speak without being called?',
          notes: ['Net control directs communication.', 'On a directed net, wait for direction except when reporting an emergency.'],
          refs: 'T2C02, T2C05, T2C07'
        },
        {
          title: 'Emergency communications',
          visual: [['Routine operation', 'FCC rules apply'], ['Immediate danger', 'Part 97 addresses urgent safety communications']],
          idea: 'Part 97 permits essential communications for immediate safety of life or immediate protection of property when normal systems are unavailable. Work within the conditions for the emergency or distress exception.',
          say: 'What makes the exam’s emergency exception different from routine operation?',
          notes: ['FCC rules also apply during emergency operations.', 'Remember immediate danger and normal communications unavailable.'],
          refs: 'T2C01, T2C09 · 47 CFR §§ 97.403–97.405'
        }
      ]
    },
    T3: {
      title: 'Radio waves and propagation',
      drill: ['T3A01', 'T3A04', 'T3B06', 'T3B08', 'T3C04', 'T3C06'],
      steps: [
        {
          title: 'Multipath can strengthen or weaken a signal',
          visual: [['Direct path', 'One copy of the signal arrives'], ['Reflected path', 'A second copy arrives by a different route'], ['At the receiver', 'The copies add or cancel']],
          idea: 'Signals can reach the same receiver by more than one path. Small changes in position can change how these copies combine, which helps explain the rapid flutter heard in a moving vehicle.',
          say: 'Why can a signal get stronger or weaker as a vehicle moves?',
          notes: ['Multipath produces multiple versions of the same signal.', 'Those copies can reinforce or cancel each other.'],
          refs: 'T3A01, T3A06, T3A08'
        },
        {
          title: 'Polarization is the direction of the electric field',
          visual: [['Vertical polarization', '↕ Electric field is vertical'], ['Horizontal polarization', '↔ Electric field is horizontal']],
          idea: 'A vertical antenna and a horizontal antenna are cross-polarized. For a direct link, this mismatch normally weakens the received signal.',
          say: 'What field defines polarization, and what happens when the two antennas are cross-polarized?',
          notes: ['Polarization follows the electric field.', 'Cross-polarization reduces received signal strength.'],
          refs: 'T3A03, T3A04, T3B02'
        },
        {
          title: 'Frequency and wavelength',
          visual: [['150 MHz', '300 ÷ 150 ≈ 2 meters'], ['300 MHz', '300 ÷ 300 ≈ 1 meter']],
          idea: 'Wavelength is the distance between repeating points on a wave. In free space, divide 300 by frequency in MHz to find approximate wavelength in meters. Doubling frequency cuts wavelength in half.',
          say: 'If you double the frequency, why does the wavelength get shorter?',
          notes: ['Wavelength in meters ≈ 300 ÷ frequency in MHz.', 'Radio waves in free space travel at the speed of light.'],
          refs: 'T3B04, T3B05, T3B06'
        },
        {
          title: 'Recognize the frequency ranges',
          visual: [['HF', '3 to 30 MHz'], ['VHF', '30 to 300 MHz'], ['UHF', '300 to 3,000 MHz']],
          idea: 'Look for the boundary numbers 3, 30, 300, and 3,000 MHz. Each range spans a factor of ten. The 2-meter frequency of 146.52 MHz is in VHF.',
          say: 'Which range contains 146.52 MHz? What is the lower edge of UHF?',
          notes: ['HF covers 3–30 MHz and VHF covers 30–300 MHz.', 'UHF covers 300–3,000 MHz.'],
          refs: 'T3B08, T3B09, T3B10'
        },
        {
          title: 'Ionospheric paths',
          flow: true,
          visual: [['Transmitting station', 'Radio wave leaves the ground'], ['Ionosphere', 'Some signals bend back toward Earth'], ['Distant station', 'Receives beyond the horizon']],
          idea: 'Long-distance ionospheric propagation is more common on HF. The F region can support long paths on 6 and 10 meters near a solar peak. Sporadic E can also open 6 meters.',
          say: 'Which region enables these long paths? What opening is associated with 6 meters?',
          notes: ['HF is commonly used for long ionospheric paths.', 'Think Sporadic E for 6-meter openings.'],
          refs: 'T3A11, T3C02, T3C04, T3C10'
        },
        {
          title: 'Terrain edges and atmospheric ducts',
          visual: [['Ridge edge', 'Knife-edge diffraction bends the path around an obstacle'], ['Temperature inversion', 'Tropospheric ducting can extend a VHF/UHF path']],
          idea: 'A sharp terrain edge and a layer of air can each help a signal reach beyond a direct path. Think of the first as bending at a ridge and the second as traveling along an atmospheric layer.',
          say: 'What is the ridge mechanism called? Which weather feature can produce a duct?',
          notes: ['Ridge or sharp edge = diffraction.', 'Temperature inversion can produce tropospheric ducting.'],
          refs: 'T3C05, T3C06, T3C08'
        }
      ]
    },
    T4: {
      title: 'Amateur radio practices',
      drill: ['T4A03', 'T4A05', 'T4A09', 'T4B06', 'T4B08', 'T4B09'],
      steps: [
        {
          title: 'Station power and voltage drop',
          flow: true,
          visual: [['DC supply', 'Provides the specified voltage'], ['Power leads', 'Resistance causes voltage drop'], ['Transceiver', 'Needs more current to transmit']],
          idea: 'A radio typically draws more current when transmitting than when receiving. At higher current, resistance in the supply leads causes a larger voltage drop. This explains the pool’s emphasis on adequately sized power leads.',
          say: 'Why is voltage drop more noticeable during transmission?',
          notes: ['Transmission usually draws more current.', 'Lead resistance causes voltage drop.'],
          refs: 'T4A01, T4A03'
        },
        {
          title: 'The feed-line signal path',
          flow: true,
          visual: [['Transceiver', 'Sends RF'], ['SWR meter', 'Sits in line with the feed line'], ['Antenna', 'Radiates the RF signal']],
          idea: 'Think of an in-line meter as a checkpoint along the RF path. The pool asks where an SWR meter goes when measuring an antenna system.',
          say: 'Where does an in-line SWR meter sit in the signal path?',
          notes: ['Transmitter → SWR meter → antenna.', 'The meter is in the feed line.'],
          refs: 'T4A05'
        },
        {
          title: 'Computer audio and transmit control',
          visual: [['Radio → computer', 'Receive audio goes to the computer input'], ['Computer → radio', 'Transmit audio goes back to the radio'], ['Keying', 'Signals when the radio should transmit']],
          idea: 'A sound-card mode such as FT8 needs audio paths in both directions. Keying is the separate control that tells the radio when to transmit.',
          say: 'Which way does received audio flow, and what tells the station to transmit?',
          notes: ['Receive audio goes from radio to computer.', 'Transmit audio goes the other way. Keying controls transmit.'],
          refs: 'T4A04, T4A06, T4A07'
        },
        {
          title: 'Estimate battery operating time',
          visual: [['Battery rating', '12 ampere-hours'], ['Average current', '2 amperes'], ['Ideal estimate', '12 Ah ÷ 2 A = 6 hours']],
          idea: 'Divide the ampere-hour rating by average current. Real runtime also depends on the battery and operating conditions, so this calculation gives an estimate.',
          say: 'What goes in the denominator, and what unit does the result have?',
          notes: ['Estimated hours = battery Ah ÷ average A.', 'Use average current for the operating pattern.'],
          refs: 'T4A09'
        },
        {
          title: 'Three receiver controls',
          visual: [['Squelch', 'Mutes audio below a threshold'], ['RIT / Clarifier', 'Adjusts receive tuning'], ['Filter width', 'Limits the range of frequencies you hear']],
          idea: 'Opening squelch lets you hear weak signals that were being muted. RIT fine-tunes the receiver while keeping the transmit frequency set. A filter that matches the mode can reduce nearby interference.',
          say: 'Which control helps when received speech is slightly off pitch? Which helps reject nearby signals?',
          notes: ['RIT changes receive tuning.', 'Filter width should suit the mode.'],
          refs: 'T4B03, T4B06, T4B08'
        },
        {
          title: 'Digital radio configuration',
          visual: [['Code plug', 'A radio’s saved configuration data'], ['Group ID', 'Selects a DMR talkgroup'], ['Call sign', 'Required in a D-STAR radio before transmitting']],
          idea: 'A code plug groups settings for channels, repeaters, and talkgroups. The DMR talkgroup ID selects the group whose traffic you want. D-STAR uses your call sign to identify you.',
          say: 'What does a code plug store? What identifies a specific talkgroup?',
          notes: ['Code plug = radio configuration data.', 'Select a DMR talkgroup using its group ID.'],
          refs: 'T4B07, T4B09, T4B11'
        }
      ]
    },
    T5: {
      title: 'Electrical principles',
      drill: ['T5A05', 'T5D04', 'T5C09', 'T5B10', 'T5B05', 'T5D14'],
      steps: [
        {
          title: 'Voltage, current, and resistance',
          visual: [['Voltage (E)', 'Water pressure'], ['Current (I)', 'Water flow rate'], ['Resistance (R)', 'A pinch in the hose']],
          idea: 'In the hose analogy, a pressure difference drives the flow and a pinch restricts it. In a closed circuit, a voltage difference drives current and resistance opposes it.',
          say: 'Use the hose picture to explain all three terms and give their units.',
          notes: ['Voltage is measured in volts (V).', 'Current is measured in amperes (A).', 'Resistance is measured in ohms (Ω).'],
          refs: 'T5A01, T5A05'
        },
        {
          title: 'Ohm’s law',
          triangle: ['E', 'I', 'R'],
          formulas: [['Voltage (E)', 'E = I × R'], ['Current (I)', 'I = E ÷ R'], ['Resistance (R)', 'R = E ÷ I', '90 V ÷ 3 A = 30 Ω']],
          idea: 'Cover the letter you want to find. Multiply the two letters side by side, or divide the top by the remaining bottom letter.',
          say: 'Draw E above I and R. Which operation finds resistance from voltage and current?',
          notes: ['E = I × R, I = E ÷ R, R = E ÷ I.', 'Write the formula, substitute the values, and include the unit.'],
          refs: 'T5D01–T5D04'
        },
        {
          title: 'DC power',
          triangle: ['P', 'I', 'E'],
          formulas: [['Power (P)', 'P = I × E', '10 A × 13.8 V = 138 W'], ['Current (I)', 'I = P ÷ E', '120 W ÷ 12 V = 10 A'], ['Voltage (E)', 'E = P ÷ I']],
          idea: 'Remember PIE. P is power in watts, I is current in amperes, and E is voltage in volts.',
          say: 'Draw P above I and E. Which operation finds power? Which finds current?',
          notes: ['P = I × E, I = P ÷ E, E = P ÷ I.', 'Power is measured in watts (W).'],
          refs: 'T5C08, T5C09, T5C11'
        },
        {
          title: 'Decibels and power ratios',
          visual: [['±3 dB', 'About double or half'], ['±6 dB', 'About 4× or ¼'], ['±10 dB', '10× or ⅒']],
          idea: 'Compare final power to starting power. From 12 W to 3 W, the ratio is 3 ÷ 12 = ¼. A quarter of the starting power is about −6 dB.',
          say: 'If power goes from 5 W to 10 W, what is the ratio and the approximate dB change?',
          notes: ['Power increase gives positive dB. Power decrease gives negative dB.', 'Double ≈ +3 dB. One quarter ≈ −6 dB. Tenfold = +10 dB.'],
          refs: 'T5B09–T5B11'
        },
        {
          title: 'Metric prefixes',
          visual: [['milli (m)', '1 ÷ 1,000'], ['Base unit', 'A, W, Hz'], ['kilo (k)', '1,000'], ['mega (M)', '1,000,000']],
          idea: 'Each neighboring box is a factor of 1,000. You need more of a smaller unit, so 1.5 A = 1,500 mA. You need fewer of a larger unit, so 500 mW = 0.5 W.',
          say: 'Convert 500 mW to watts. Which letters are capitalized in kHz and MHz?',
          notes: ['1.5 A = 1,500 mA. 500 mW = 0.5 W.', 'Write kHz with a lowercase k and MHz with an uppercase M.'],
          refs: 'T5B01, T5B05, T5C06, T5C07'
        },
        {
          title: 'Series and parallel',
          visual: [['Series', 'One path. Same current through every component.', 'series'], ['Parallel', 'Branches share two nodes. Same voltage across each branch.', 'parallel']],
          idea: 'Picture a one-lane route next to two routes that split and rejoin. In series, current has one path. Each parallel branch starts and ends at the same two electrical points.',
          say: 'What stays the same through series components? What stays the same across parallel branches?',
          notes: ['Series = same current.', 'Parallel = same voltage across branches.'],
          refs: 'T5D13, T5D14'
        },
        {
          title: 'Fields and electrical units',
          visual: [['Capacitance', 'Electric field · Farads (F)'], ['Inductance', 'Magnetic field · Henries (H)']],
          idea: 'Use C-E-F for capacitance, electric field, farad. Use I-M-H for inductance, magnetic field, henry.',
          say: 'Name the property, the kind of field, and the unit for each pair.',
          notes: ['Capacitance relates to electric fields and uses farads.', 'Inductance relates to magnetic fields and uses henries.', 'Impedance uses ohms. Frequency uses hertz.'],
          refs: 'T5A06, T5C01–T5C05'
        }
      ]
    },
    T6: {
      title: 'Electronic components',
      drill: ['T6A04', 'T6B02', 'T6B06', 'T6C02', 'T6D02', 'T6D11'],
      steps: [
        {
          title: 'Resistors, capacitors, and inductors',
          visual: [['Resistor', 'Opposes current'], ['Capacitor', 'Stores energy in an electric field'], ['Inductor', 'Stores energy in a magnetic field']],
          idea: 'Think resistance, electric field, and magnetic field. A potentiometer is a variable resistor. Two conductors separated by an insulator form a capacitor. A wire wound into a coil is a common inductor.',
          say: 'Which part has plates? Which one is often a coil?',
          notes: ['Capacitor → electric field.', 'Inductor → magnetic field.', 'Potentiometer → variable resistance.'],
          refs: 'T6A01, T6A02, T6A04, T6A05, T6A06, T6A07'
        },
        {
          title: 'Diodes and LEDs',
          visual: [['Diode', 'Conducts readily in the forward direction'], ['Stripe', 'Often marks the cathode on a diode package'], ['LED', 'Produces light with forward current']],
          idea: 'A diode has an anode and a cathode. It conducts much more easily in one direction. A light-emitting diode uses forward current to produce light.',
          say: 'What do the stripe and the letters LED tell you?',
          notes: ['Stripe usually marks the cathode.', 'LED = light-emitting diode. Forward current produces light.'],
          refs: 'T6B02, T6B06, T6B07, T6B09'
        },
        {
          title: 'Two transistor families',
          visual: [['Bipolar transistor', 'Emitter · base · collector'], ['Field-effect transistor', 'Source · gate · drain']],
          idea: 'A transistor can control a larger electrical signal using a smaller input. It can act as a switch or amplify a signal. The two families have different names for their terminals.',
          say: 'Name the three bipolar transistor terminals. Which transistor family does FET stand for?',
          notes: ['Bipolar terminal names are emitter, base, and collector.', 'FET means field-effect transistor.'],
          refs: 'T6B03, T6B04, T6B05, T6B08, T6B12'
        },
        {
          title: 'Read the official schematic',
          figureQuestion: 'T6C02',
          idea: 'In Figure T-1, find component 1. The zigzag symbol is a resistor. A schematic uses symbols and connections to show electrical relationships rather than the physical arrangement of parts.',
          say: 'Locate component 1. What does the zigzag tell you?',
          notes: ['Component 1 in Figure T-1 is a resistor.', 'A schematic shows how components connect.'],
          refs: 'T6C01, T6C02, T6C12'
        },
        {
          title: 'What the circuit blocks do',
          visual: [['Rectifier', 'Converts AC to pulsating DC'], ['Regulator', 'Holds output voltage steady'], ['Relay', 'An electrically controlled switch']],
          idea: 'Match each block to its job. A rectifier makes current flow in one direction. A regulator stabilizes voltage. A relay lets one circuit control switching in another.',
          say: 'Which block changes AC into DC? Which one is a switch?',
          notes: ['Rectifier → converts AC to DC.', 'Regulator → stabilizes voltage. Relay → switches electrically.'],
          refs: 'T6D01, T6D02, T6D05'
        },
        {
          title: 'The LC tuned circuit',
          visual: [['L', 'Inductor'], ['C', 'Capacitor'], ['Resonance', 'A frequency selected by the combination']],
          idea: 'An inductor and a capacitor can form a tuned circuit in series or parallel. Together their electric and magnetic fields exchange stored energy. At resonance, the circuit responds differently from nearby frequencies.',
          say: 'Which two components make up an LC tuned circuit?',
          notes: ['L stands for inductance. C stands for capacitance.', 'An LC circuit can be wired in series or parallel.'],
          refs: 'T6D11'
        }
      ]
    },
    T7: {
      title: 'Practical circuits and equipment',
      drill: ['T7A03', 'T7A04', 'T7B06', 'T7C01', 'T7C06', 'T7D02'],
      steps: [
        {
          title: 'Radio blocks and what they do',
          flow: true,
          visual: [['Oscillator', 'Generates a signal'], ['Mixer', 'Combines signals and produces new frequencies'], ['Filter', 'Passes the wanted frequency range']],
          idea: 'A mixer can shift a signal into a frequency range that is easier for a receiver to process. An oscillator supplies a signal to the mixer. A transceiver combines a transmitter and receiver.',
          say: 'Which block generates the signal used by a mixer? What does the mixer do with it?',
          notes: ['Oscillator generates a signal.', 'Mixer makes sum and difference frequencies.'],
          refs: 'T7A02, T7A03, T7A05'
        },
        {
          title: 'Sensitivity and selectivity',
          visual: [['Sensitivity', 'Hear a weak station'], ['Selectivity', 'Separate nearby frequencies']],
          idea: 'Imagine a faint voice beside a loud one. Sensitivity helps the receiver detect weak signals. Selectivity helps separate signals that are close in frequency.',
          say: 'You hear two neighboring stations at once. Which receiver property matters most?',
          notes: ['Sensitivity is the ability to hear weak signals.', 'Selectivity is the ability to separate closely spaced signals.'],
          refs: 'T7A01, T7A04'
        },
        {
          title: 'Start with the station when interference is reported',
          flow: true,
          visual: [['Report', 'Someone hears an unwanted signal'], ['Own station', 'Confirm normal operation first'], ['Signal path', 'Consider where unwanted RF reaches equipment']],
          idea: 'The exam’s first step is to check your station and see whether you can reproduce the interference on your own receiver. RF can enter equipment through connected cables or through an overloaded receiver input.',
          say: 'Why check your own station before assuming what caused the interference?',
          notes: ['Start with your station’s operation.', 'An overloaded receiver can respond to signals outside its intended band.'],
          refs: 'T7B02, T7B06, T7B11'
        },
        {
          title: 'Dummy load or antenna analyzer?',
          visual: [['Dummy load', 'Absorbs test power without intentionally radiating'], ['Antenna analyzer', 'Checks the antenna system’s behavior at RF']],
          idea: 'A dummy load stands in for an antenna when testing a transmitter. An antenna analyzer is for measuring the antenna system itself, including its SWR or resonant frequency.',
          say: 'Which tool lets you test a transmitter without putting the test signal on the air?',
          notes: ['Dummy load → transmitter test.', 'Antenna analyzer → antenna-system measurements.'],
          refs: 'T7C01, T7C02, T7C03, T7C07'
        },
        {
          title: 'Standing wave ratio',
          visual: [['1:1 SWR', 'Impedance match at the measurement point'], ['Higher SWR', 'Reflection indicates a mismatch']],
          idea: 'When an antenna system and feed line are mismatched, some energy is reflected. A transmitter can cut back its output to protect its output stage when SWR is high.',
          say: 'What does 1:1 indicate, and why might a transmitter reduce power?',
          notes: ['1:1 indicates a match at the measurement point.', 'High SWR points to an impedance mismatch.'],
          refs: 'T7C04, T7C05, T7C06'
        },
        {
          title: 'Voltage across, current through',
          visual: [['Voltmeter', 'Parallel, across two points'], ['Ammeter', 'Series, in the current path'], ['Ohmmeter', 'Resistance of an unpowered circuit']],
          idea: 'Read the connection from the quantity being measured. Voltage is the difference between two points. Current is the flow through a path. Treat this picture as a way to recognize exam terms.',
          say: 'Which meter reads across two points, and which is shown in the current path?',
          notes: ['Voltage → parallel. Current → series.', 'The resistance setting is for an unpowered circuit.'],
          refs: 'T7D01, T7D02, T7D03, T7D04, T7D11'
        }
      ]
    },
    T8: {
      title: 'Signals and operating modes',
      drill: ['T8A05', 'T8A07', 'T8B07', 'T8C05', 'T8D02', 'T8D11'],
      steps: [
        {
          title: 'Compare channel widths',
          visual: [['CW', 'About 150 Hz for conventional Morse code', 1], ['SSB voice', 'About 3 kHz', 20], ['VHF FM voice', 'Typically 10 to 15 kHz', 100]],
          idea: 'Bandwidth is how much frequency space a signal occupies. CW is the narrowest of these examples. SSB voice occupies less bandwidth than typical VHF FM voice.',
          say: 'Order CW, SSB voice, and VHF FM voice from narrowest to widest.',
          notes: ['CW ≈ 0.15 kHz. SSB voice ≈ 3 kHz.', 'Typical VHF FM voice ≈ 10–15 kHz.'],
          refs: 'T8A05, T8A07, T8A08, T8A09, T8A11'
        },
        {
          title: 'Modulation and sidebands',
          visual: [['FM', 'Carrier frequency varies'], ['PM', 'Carrier phase varies'], ['SSB', 'One sideband carries the information']],
          idea: 'Different modes vary different properties of an RF signal. A VHF repeater typically uses FM. For weak-signal voice on VHF and UHF, the usual SSB choice is upper sideband.',
          say: 'What varies in FM, and which sideband is normally used for VHF/UHF SSB voice?',
          notes: ['FM varies frequency. PM varies phase.', 'VHF/UHF SSB voice generally uses the upper sideband.'],
          refs: 'T8A01, T8A02, T8A04, T8A06'
        },
        {
          title: 'Satellite links and Doppler shift',
          flow: true,
          visual: [['Earth station', 'Transmits on the uplink'], ['Satellite', 'Relays or transmits signals'], ['Earth station', 'Receives on the downlink']],
          idea: 'Motion between the satellite and the ground station changes the frequency you hear. This is Doppler shift. Telemetry carries information about the satellite’s health and status.',
          say: 'Which direction is the uplink, and what causes the change in received frequency?',
          notes: ['Uplink goes to the satellite. Downlink comes from it.', 'Doppler shift comes from relative motion.'],
          refs: 'T8B01, T8B05, T8B07, T8B08'
        },
        {
          title: 'Where is the station?',
          visual: [['Direction finding', 'A directional antenna helps find a signal’s direction'], ['Grid square', 'A letter-number label for a location'], ['APRS', 'Can put station positions on a map']],
          idea: 'Direction finding uses the received radio signal to estimate where it came from. A grid square describes the location itself. APRS can share position and other information in near real time.',
          say: 'Which one helps locate a transmitter by its signal, and which one labels a map area?',
          notes: ['Direction finding uses a directional antenna.', 'Grid squares label places. APRS can share positions.'],
          refs: 'T8C01, T8C02, T8C05, T8D05'
        },
        {
          title: 'How amateur systems can link over the internet',
          flow: true,
          visual: [['Radio station', 'Uses a local RF link'], ['Gateway', 'Connects radio and network systems'], ['Internet link', 'Can reach another station or repeater']],
          idea: 'VoIP carries voice digitally over the internet. A gateway can connect an amateur radio system to another communication system. EchoLink is a service used for amateur voice connections through the internet.',
          say: 'Which part joins the radio side to the network side?',
          notes: ['VoIP = voice over internet protocol.', 'A gateway can connect radio and network systems.'],
          refs: 'T8C07, T8C08, T8C09, T8C11'
        },
        {
          title: 'Weak signals and retry requests',
          visual: [['FT8', 'Can work at low signal-to-noise ratios'], ['ARQ', 'Requests that damaged data be sent again']],
          idea: 'FT8 is a digital weak-signal mode. In a system that uses automatic repeat request, the receiver detects errors and asks the sender to retransmit the affected data.',
          say: 'Which example is a mode for weak signals? Which describes how a system recovers data after an error?',
          notes: ['FT8 can operate at low signal-to-noise ratios.', 'ARQ detects errors and requests retransmission.'],
          refs: 'T8D02, T8D11'
        }
      ]
    },
    T9: {
      title: 'Antennas and feed lines',
      drill: ['T9A01', 'T9A05', 'T9A10', 'T9B02', 'T9B05', 'T9B12'],
      steps: [
        {
          title: 'A beam concentrates the signal',
          visual: [['Beam antenna', 'Stronger radiation in a chosen direction'], ['Yagi', 'An example of a directional antenna'], ['Gain', 'Signal strength in a direction compared with a reference']],
          idea: 'Think of how a flashlight concentrates light in one direction. A beam antenna concentrates RF in a similar way. The pattern changes while the transmitter’s output power stays the same.',
          say: 'Why can one station hear a beam better than another station off to the side?',
          notes: ['Yagi is a common beam antenna.', 'Gain describes a direction and a comparison to a reference.'],
          refs: 'T9A01, T9A06, T9A11'
        },
        {
          title: 'A dipole radiates most strongly broadside',
          visual: [['Dipole wire', 'Two arms extend from the center'], ['Broadside', 'Strong directions are across the wire'], ['Off the ends', 'Weaker directions along the wire']],
          diagram: 'dipole',
          idea: 'Imagine the wire laid left to right. In the plane of the drawing, radiation is strongest above and below the wire. Pointing an end at a station puts that station in a weaker direction.',
          say: 'Draw the wire left to right. Which directions should the two strong arrows point?',
          notes: ['Broadside means perpendicular to the wire.', 'The strongest directions are broadside to a half-wave dipole.'],
          refs: 'T9A10'
        },
        {
          title: 'Length and resonant frequency',
          visual: [['Longer radiator', 'Lower resonant frequency'], ['Shorter radiator', 'Higher resonant frequency'], ['Loading coil', 'Makes a short element electrically longer']],
          idea: 'For the same basic antenna design, higher frequencies need a shorter resonant length. A roughly 19-inch vertical is a quarter-wave example for the 2-meter band. A loading coil can electrically lengthen a short element.',
          say: 'What happens to the resonant frequency when the antenna is shortened?',
          notes: ['Shorter → higher frequency.', 'A loading inductor increases electrical length.'],
          refs: 'T9A02, T9A05, T9A08'
        },
        {
          title: 'The feed line carries RF',
          flow: true,
          visual: [['Transceiver', 'Produces the RF signal'], ['Coax', 'Common nominal impedance of 50 Ω'], ['Antenna', 'Receives the power left after line loss']],
          idea: 'Feed-line loss is power lost along the cable. For a given length and type of line, loss generally grows as frequency increases. That is why cable choice matters more on higher bands.',
          say: 'What is a common coax impedance, and what happens to loss at higher frequencies?',
          notes: ['50 Ω coax is common in amateur stations.', 'Feed-line loss generally rises with frequency.'],
          refs: 'T9B02, T9B03, T9B05, T9B10'
        },
        {
          title: 'Connectors and loose connections',
          visual: [['Type N', 'An exam example for frequencies above 400 MHz'], ['PL-259', 'Commonly used at HF and VHF'], ['Loose connection', 'Can make SWR readings jump']],
          idea: 'The connector sits between parts of the RF path. Different types suit different frequency ranges. A poor connection can make the load seen by the transmitter change as the connection moves.',
          say: 'Which connector does the pool associate with frequencies above 400 MHz? What might cause an erratic SWR reading?',
          notes: ['Remember Type N for the above-400-MHz question.', 'A loose antenna or feed-line connection can make the reading erratic.'],
          refs: 'T9B06, T9B07, T9B09'
        },
        {
          title: 'SWR measures a match',
          visual: [['Feed line', 'Has a characteristic impedance'], ['Load', 'Has an impedance at the measurement frequency'], ['SWR', 'Shows how well the two match']],
          idea: 'SWR compares how the load and transmission line work together. A tuner can present a suitable impedance to the transceiver. The antenna’s radiation efficiency is a separate property.',
          say: 'What relationship does SWR measure? What impedance does a tuner help the radio see?',
          notes: ['SWR reflects the load-to-line match.', 'A tuner helps match the antenna system to the transmitter output.'],
          refs: 'T9B04, T9B12'
        }
      ]
    },
    T0: {
      title: 'Safety',
      drill: ['T0A01', 'T0A04', 'T0B04', 'T0C01', 'T0C11', 'T0C13'],
      steps: [
        {
          title: 'Electrical and battery hazards',
          visual: [['Shorted battery', 'High current can cause burns or fire'], ['Fuse', 'Interrupts overload current'], ['Filter capacitor', 'Can retain charge after power is off']],
          idea: 'A battery can deliver enough current to cause serious injury if shorted. A fuse opens during an overload. Some equipment holds a dangerous charge after it is switched off. Use qualified help for electrical service.',
          say: 'What is a fuse for? Why can powered-off equipment still be dangerous?',
          notes: ['A battery short can cause burns, fire, or an explosion.', 'A fuse opens on overload. Capacitors can retain charge.'],
          refs: 'T0A01, T0A04, T0A05, T0A11'
        },
        {
          title: 'Keep antennas clear of power lines',
          visual: [['Overhead wires', 'A shock hazard'], ['Antenna or support', 'Can touch a line while moving or falling'], ['Qualified crew', 'Handles tower and antenna work']],
          idea: 'Consider the entire area an antenna or support could reach if it shifted or fell. Keep clear of overhead lines. Tower work brings fall and electrical hazards and belongs with qualified professionals.',
          say: 'Why must you think about where an antenna could fall as well as where it normally sits?',
          notes: ['Look for overhead power lines and stay clear.', 'Use qualified help for antenna or tower work.'],
          refs: 'T0B03, T0B04, T0B06, T0B09'
        },
        {
          title: 'RF is non-ionizing and can still cause harm',
          visual: [['RF energy', 'Non-ionizing radiation'], ['Tissue', 'Can absorb energy and heat up'], ['Antenna contact', 'Can cause an RF burn']],
          idea: 'Non-ionizing describes how RF interacts with matter. At sufficient levels RF can heat body tissue, and contact with an energized antenna can cause an RF burn.',
          say: 'How can RF cause injury even though it is non-ionizing?',
          notes: ['RF is non-ionizing.', 'RF heating and RF burns are safety concerns.'],
          refs: 'T0C01, T0C05, T0C07'
        },
        {
          title: 'Transmit time affects average exposure',
          visual: [['Equal peak power', 'Same level while transmitting'], ['More time transmitting', 'Larger transmit duty cycle'], ['Over the interval', 'Higher average exposure in otherwise equal conditions']],
          idea: 'Transmit duty cycle is the fraction of the time that the station transmits. Frequency, power, antenna pattern, distance, and duration all matter when evaluating RF exposure.',
          say: 'Two otherwise equal stations use the same power. Which has greater average exposure, the one sending briefly or the one transmitting longer?',
          notes: ['Transmit duty cycle = percentage of time transmitting.', 'Average exposure depends in part on transmit time.'],
          refs: 'T0C04, T0C10, T0C11'
        },
        {
          title: 'Who is responsible for RF safety?',
          flow: true,
          visual: [['Station licensee', 'Responsible for exposure compliance'], ['Station changes', 'Can change exposure'], ['Evaluation', 'Reassess when equipment or antennas change']],
          idea: 'The station licensee is responsible for compliance. A change in the transmitter or antenna system can alter exposure, so revisit the station evaluation. Study the factors here and use qualified help for a real station assessment.',
          say: 'Who is responsible, and why can a different antenna require a fresh evaluation?',
          notes: ['The station licensee is responsible.', 'Reevaluate after changes to the transmitter or antenna system.'],
          refs: 'T0C06, T0C09, T0C13'
        }
      ]
    }
  };

  const cramTopics = {
    T1: ['FCC rules', 'hr-s8DpkMBM', 'When must you give your call sign?', 'At least every ten minutes during a communication and at its end.'],
    T2: ['Operating procedures', 'wYgdqLnnq8w', 'What is the difference between simplex and repeater operation?', 'Simplex uses the same frequency in both directions. A conventional repeater listens on one frequency and retransmits on another.'],
    T3: ['Radio waves', 'vNJJcWyqA5c', 'What happens to wavelength when frequency doubles?', 'Wavelength halves. In free space, wavelength in meters is approximately 300 divided by frequency in MHz.'],
    T4: ['Station setup', '3Lmu86tkzhk', 'A receiver hisses between signals. Which control can quiet it?', 'Squelch mutes the receiver until a signal reaches the selected threshold.'],
    T5: ['Electrical principles', 'btN7RYJT9LU', 'What current flows through 6 ohms with 12 volts across it?', 'Ohm’s law gives I = V ÷ R, so 12 ÷ 6 = 2 amperes.'],
    T6: ['Electronic components', 'gq_fRvK2wrg', 'How do capacitors and inductors store energy?', 'A capacitor stores energy in an electric field. An inductor stores energy in a magnetic field.'],
    T7: ['Station equipment and measurements', 'acTYUn7QdL4', 'What does an SWR meter help you check?', 'How well the antenna system impedance matches the feed line. A 1:1 standing wave ratio indicates a match at the measurement point.'],
    T8: ['Signals and operating modes', 'IT_1hT1UnQk', 'In FM, what changes with the information being sent?', 'The instantaneous frequency of the carrier varies with the modulating signal.'],
    T9: ['Antennas and feed lines', 'tG4O0DhHXeg', 'How does a beam antenna provide gain?', 'It concentrates radiation in particular directions. The antenna itself adds no transmitter power.'],
    T0: ['Safety', '44KrF6ZZyK4', 'Which factors affect RF exposure near an antenna?', 'Consider frequency, power, antenna pattern, distance and the fraction of time the station transmits.']
  };

  function videoLink(topic) {
    const [title, id] = cramTopics[topic];
    return `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">Watch ${esc(title)} on YouTube</a>`;
  }

  function openCram(topic = 'T1') {
    if (CC !== 'technician' || !Object.hasOwn(cramTopics, topic)) return;
    stopPoolTimer();
    stopAutoCram();
    window.studyUpgrades?.stop();
    screen = 'techniciancram';
    LS = cur = quiz = activePrep = null;
    drawNav();
    const [title, , prompt, answer] = cramTopics[topic];
    view.innerHTML = `<section class="card radio-guide">
      <button type="button" onclick="home()">Back to Technician topics</button>
      <h2 tabindex="-1" id="cram-heading">Ham Cram</h2>
      <label for="cram-topic">Choose a topic</label>
      <select id="cram-topic">${Object.entries(cramTopics).map(([key, [name]]) =>
        `<option value="${key}" ${key === topic ? 'selected' : ''}>${key} · ${esc(name)}</option>`).join('')}</select>
      <h3>${esc(title)}</h3>
      <p>${videoLink(topic)} <span class="hint">(opens a new tab, requires internet)</span></p>
      <p>${esc(prompt)}</p><details><summary>Reveal answer</summary><p>${esc(answer)}</p></details>
      <p>Try one question from each group in ${topic}. Previously missed questions come first within each group.</p>
      <div class="row radio-drill-actions">
        <button type="button" id="cram-picture-guide" class="primary">Open ${topic} picture guide</button>
        <button type="button" id="cram-auto-play">Auto-Play ${topic} Q&amp;A</button>
        <button type="button" id="cram-drill" ${poolIsCurrent() ? '' : 'disabled'}>Start ${topic} drill</button>
      </div>
      ${poolIsCurrent() ? '' : '<p>The drill is outside the pool validity period.</p>'}
      <details class="radio-formula"><summary>Video library: complete 13-video Ham Cram series (T1 through T0)</summary>
        <ul>
          <li><a href="https://youtu.be/3XLhYSIFsKU" target="_blank" rel="noopener noreferrer">Full 409 Q&amp;A Exam Cram (2x Repeat + 10 Quizzes)</a></li>
          <li><a href="https://youtu.be/maiWXiGe--o" target="_blank" rel="noopener noreferrer">Sleep Study: All 409 Q&amp;A with Calm Rain &amp; 15:00 Fade to Black</a></li>
          <li><a href="https://youtu.be/gujRlGy2HB0" target="_blank" rel="noopener noreferrer">Rules &amp; Radio Part 1: FCC Rules &amp; Bands (T1)</a></li>
          <li><a href="https://youtu.be/2ArJUpPfQlc" target="_blank" rel="noopener noreferrer">Rules &amp; Radio Part 2: Operating &amp; Repeaters (T2 &amp; T4)</a></li>
          <li><a href="https://youtu.be/YwtiNxHUjyU" target="_blank" rel="noopener noreferrer">Rules &amp; Radio Part 3: Waves, Modes &amp; Antennas (T3, T8, T9)</a></li>
          <li><a href="https://youtu.be/akkN8_uP7BU" target="_blank" rel="noopener noreferrer">Math Part 1: Ohm&#39;s Law Triangle (Write-Along)</a></li>
          <li><a href="https://youtu.be/YAzxeKsXo2U" target="_blank" rel="noopener noreferrer">Math Part 2: Power Triangle PIE (Write-Along)</a></li>
          <li><a href="https://youtu.be/DFdNlyjpiYM" target="_blank" rel="noopener noreferrer">Math Part 3: Decibels 3-6-10 Shortcut (Write-Along)</a></li>
          <li><a href="https://youtu.be/kXGTI-q4j3I" target="_blank" rel="noopener noreferrer">Math Part 4: Metric Jumps &amp; Wavelength 300/MHz (Write-Along)</a></li>
          <li><a href="https://youtu.be/PbL08D6fMOI" target="_blank" rel="noopener noreferrer">Electronics Part 1: Core Components (Sketch-Along)</a></li>
          <li><a href="https://youtu.be/gyFykjoeU1g" target="_blank" rel="noopener noreferrer">Electronics Part 2: Reading Exam Schematics T-1, T-2, T-3</a></li>
          <li><a href="https://youtu.be/RvQMAeb1FYA" target="_blank" rel="noopener noreferrer">Electronics Part 3: Station Chain, Dummy Load &amp; Multimeters</a></li>
          <li><a href="https://youtu.be/bkOrtEoFIeY" target="_blank" rel="noopener noreferrer">Electronics Part 4: Electrical, Tower &amp; RF Safety Rules</a></li>
        </ul>
      </details>
    </section>`;
    document.getElementById('cram-topic').onchange = event => {
      openCram(event.target.value);
      document.getElementById('cram-topic').focus();
    };
    document.getElementById('cram-drill').onclick = () => startDrill(topic);
    document.getElementById('cram-picture-guide').onclick = () => open(topic);
    document.getElementById('cram-auto-play').onclick = () => openAutoCram(topic);
    document.getElementById('cram-heading').focus();
  }

  function visualMarkup(step) {
    if (step.figureQuestion) return poolFigure(step.figureQuestion);
    if (step.triangle) {
      const [top, left, right] = step.triangle.map(esc);
      return `<div class="radio-formula-cue" role="img" aria-label="${top} above ${left} and ${right}"><strong>${top}</strong><span>${left}</span><span>${right}</span></div>`;
    }
    const dipole = step.diagram === 'dipole'
      ? '<div class="radio-dipole" role="img" aria-label="Horizontal dipole with two broadside arrows pointing up and down"><span>↑</span><span class="radio-dipole-wire"></span><span>↓</span></div>'
      : '';
    const list = step.flow ? 'ol' : 'ul';
    const tiles = step.visual.map(([label, cue, marker]) => {
      let shape = '';
      if (typeof marker === 'number') {
        shape = `<div class="radio-bandwidth" aria-hidden="true"><span style="width:${marker}%"></span></div>`;
      } else if (marker) {
        shape = `<div class="radio-circuit ${esc(marker)}" aria-hidden="true"></div>`;
      }
      return `<li><strong>${esc(label)}</strong>${shape}<span>${esc(cue)}</span></li>`;
    }).join('');
    return `${dipole}<${list} class="radio-visual-tiles${step.flow ? ' radio-flow' : ''}">${tiles}</${list}>`;
  }

  function formatStep(step) {
    const formulas = step.formulas?.map(([name, equation, example]) =>
      `<details class="radio-formula"><summary>Find ${esc(name)}</summary><p><strong>${esc(equation)}</strong>${example ? `<br>${esc(example)}` : ''}</p></details>`).join('') || '';
    return {
      title: step.title,
      viz: visualMarkup(step),
      text: `<p>${esc(step.idea)}</p>${formulas}
        <p><strong>Say it back</strong><br>${esc(step.say)}</p>
        <div class="radio-notes"><strong>Copy these notes</strong><ul>${step.notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul></div>
        <p class="hint">NCVEC pool · ${esc(step.refs)}</p>`
    };
  }

  function open(topic) {
    if (CC !== 'technician' || !Object.hasOwn(guides, topic)) return;
    const guide = guides[topic];
    const steps = guide.steps.map(formatStep);
    stopPoolTimer();
    stopAutoCram();
    window.studyUpgrades?.stop();
    screen = 'technicianvisual';
    LS = null;
    cur = null;
    quiz = null;
    activePrep = null;
    drawNav();
    const heading = topic + ' · ' + guide.title;
    view.innerHTML = `<section class="card radio-guide" aria-labelledby="radio-guide-title">
      <div class="row">
        <button type="button" onclick="home()">Back to Technician topics</button>
        <button type="button" id="radio-guide-cram">Ham Cram topics</button>
      </div>
      <h2 id="radio-guide-title" tabindex="-1">${esc(heading)}</h2>
      <p>${videoLink(topic)} <span class="hint">(opens a new tab, requires internet)</span></p>
      <label for="radio-guide-step">Jump to a step</label>
      <select id="radio-guide-step">
        ${guide.steps.map((step, index) => `<option value="${index}">${index + 1}. ${esc(step.title)}</option>`).join('')}
      </select>
      <div id="radio-guide-walkthrough"></div>
      <div class="row" id="radio-guide-drill"><button type="button" class="primary">Practice 6 NCVEC questions</button></div>
    </section>`;
    const picker = document.getElementById('radio-guide-step');
    const walkthrough = document.getElementById('radio-guide-walkthrough');
    const recordStep = index => {
      picker.value = String(index);
      S.technicianVisuals = {...S.technicianVisuals, [topic]: index};
      save();
    };
    const render = index => {
      picker.value = String(index);
      StudyWalk.renderStepper(walkthrough, steps, {
        label: heading + ' picture guide', startIndex: index, focusOnShow: false, onStep: recordStep, stepHeadings: true
      });
    };
    const saved = S.technicianVisuals?.[topic];
    render(Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0);
    picker.onchange = () => {
      window.studyUpgrades?.stop();
      const index = Number(picker.value);
      recordStep(index);
      render(index);
    };
    const drillButton = document.querySelector('#radio-guide-drill button');
    drillButton.onclick = () => startDrill(topic, guide.drill);
    document.getElementById('radio-guide-cram').onclick = () => openCram(topic);
    drillButton.disabled = !poolIsCurrent();
    if (drillButton.disabled) {
      const notice = document.createElement('p');
      notice.className = 'hint';
      notice.textContent = 'The NCVEC drill is available during the pool validity period.';
      drillButton.after(notice);
    }
    document.getElementById('radio-guide-title').focus();
  }

  let autoCramToken = 0;
  let autoCramPlaying = false;

  let autoCramSpoke = false;

  function stopAutoCram() {
    autoCramPlaying = false;
    autoCramToken++;
    if (autoCramSpoke && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    autoCramSpoke = false;
  }

  // Opening any other screen ends playback, not only the two buttons on this screen.
  const navBeforeAutoCram = drawNav;
  drawNav = function() {
    if (screen !== 'technicianautocram') stopAutoCram();
    navBeforeAutoCram();
  };

  function autoCramVoices() {
    if (typeof speechSynthesis === 'undefined') return [];
    return speechSynthesis.getVoices().filter(v => (v.lang || '').toLowerCase().startsWith('en') &&
      (v.localService || !offlineVoicesOnly()));
  }

  function openAutoCram(initialTopic = 'ALL') {
    if (CC !== 'technician') return;
    const allPool = window.STUDYGOAT_CATALOG?.technicianPool?.questions || [];
    if (!allPool.length) return;
    stopPoolTimer();
    stopAutoCram();
    window.studyUpgrades?.stop();
    screen = 'technicianautocram';
    LS = null;
    cur = null;
    quiz = null;
    activePrep = null;
    drawNav();

    const topicKeys = ['T1','T2','T3','T5','T6','T7','T8','T9','T4','T0'];
    const selectedStart = topicKeys.includes(initialTopic) ? initialTopic : 'ALL';
    const flagged = new Set(Array.isArray(S.technicianCramFlags) ? S.technicianCramFlags : []);

    view.innerHTML = `<section class="card radio-guide radio-autocram" aria-labelledby="autocram-heading">
      <div class="row">
        <button type="button" id="autocram-back">Back to Technician topics</button>
        <button type="button" id="autocram-cram">Ham Cram topics</button>
      </div>
      <div class="row radio-autocram-head">
        <h2 id="autocram-heading" tabindex="-1">Auto-Play Cram (409 Official Q&amp;A)</h2>
        <span class="pill" id="autocram-phase" aria-live="polite">Ready</span>
      </div>
      <p class="hint">Reads each official 2026-2030 NCVEC question, pauses so you can think, then reads and repeats the keyed answer.</p>
      <div class="radio-cram-controls">
        <label>Section
          <select id="autocram-section">
            <option value="ALL">All ${allPool.length} questions</option>
            ${topicKeys.map(k => `<option value="${k}" ${k === selectedStart ? 'selected' : ''}>${k} · ${esc(cramTopics[k][0])}</option>`).join('')}
            <option value="FLAGGED">Flagged for review</option>
          </select>
        </label>
        <label>Repeat answer
          <select id="autocram-repeats">
            <option value="1">1 time</option>
            <option value="2" selected>2 times (Recommended)</option>
            <option value="3">3 times</option>
          </select>
        </label>
        <label>Voice speed (<span id="autocram-rate-val">0.95x</span>)
          <input id="autocram-rate" type="range" min="0.65" max="1.5" step="0.05" value="0.95">
        </label>
        <label>Pause before answer (<span id="autocram-think-val">2.0s</span>)
          <input id="autocram-think" type="range" min="0" max="8" step="0.5" value="2.0">
        </label>
        <label>Pause after answer (<span id="autocram-between-val">2.5s</span>)
          <input id="autocram-between" type="range" min="0.5" max="8" step="0.5" value="2.5">
        </label>
        <label>Voice
          <select id="autocram-voice"><option value="">Default system voice</option></select>
        </label>
      </div>
      <div class="row radio-cram-toggles">
        <label><input type="checkbox" id="autocram-hide"> Hide answer until spoken</label>
        <label><input type="checkbox" id="autocram-choices"> Show all 4 choices</label>
        <label><input type="checkbox" id="autocram-shuffle"> Shuffle order</label>
      </div>
      <div class="radio-cram-card" id="autocram-card">
        <div class="row radio-autocram-head">
          <strong id="autocram-qid"></strong>
          <button type="button" id="autocram-flag">Flag for review</button>
        </div>
        <h3 id="autocram-question"></h3>
        <div class="radio-cram-answer" id="autocram-answer-box">
          <div class="hint" id="autocram-answer-label">Correct answer</div>
          <p id="autocram-answer-text"></p>
        </div>
        <ul class="radio-cram-choices" id="autocram-choices-list" hidden></ul>
      </div>
      <div class="row radio-drill-actions">
        <button type="button" id="autocram-prev">Previous</button>
        <button type="button" id="autocram-play" class="primary">Play Auto-Cram</button>
        <button type="button" id="autocram-repeat">Repeat answer</button>
        <button type="button" id="autocram-next">Next</button>
      </div>
    </section>`;

    const byId = id => document.getElementById(id);
    const phaseEl = byId('autocram-phase');
    const secEl = byId('autocram-section');
    const repEl = byId('autocram-repeats');
    const rateEl = byId('autocram-rate');
    const thinkEl = byId('autocram-think');
    const betweenEl = byId('autocram-between');
    const voiceEl = byId('autocram-voice');
    const hideEl = byId('autocram-hide');
    const choicesToggleEl = byId('autocram-choices');
    const shuffleEl = byId('autocram-shuffle');
    const qidEl = byId('autocram-qid');
    const flagBtn = byId('autocram-flag');
    const qEl = byId('autocram-question');
    const ansBoxEl = byId('autocram-answer-box');
    const ansLabelEl = byId('autocram-answer-label');
    const ansTextEl = byId('autocram-answer-text');
    const choicesListEl = byId('autocram-choices-list');
    const playBtn = byId('autocram-play');

    let deck = [];
    let index = 0;
    let revealed = true;

    function populateVoices() {
      const voices = autoCramVoices();
      if (!voices.length) return;
      const prev = voiceEl.value;
      voiceEl.innerHTML = voices.map(v => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');
      if (prev && voices.some(v => v.name === prev)) {
        voiceEl.value = prev;
      } else {
        const natural = voices.find(v => /Natural|Andrew|Aria|Guy|Jenny|Zira|David/i.test(v.name));
        if (natural) voiceEl.value = natural.name;
      }
    }
    if (typeof speechSynthesis !== 'undefined') {
      speechSynthesis.addEventListener?.('voiceschanged', function late() {
        if (voiceEl.isConnected) populateVoices();
        else speechSynthesis.removeEventListener('voiceschanged', late);
      });
      populateVoices();
    }

    function speakText(text, token) {
      return new Promise(resolve => {
        if (token !== autoCramToken) { resolve(false); return; }
        const voices = autoCramVoices();
        // Without a chosen voice the browser can pick an online one, so offline modes need an installed voice.
        if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined' ||
            (offlineVoicesOnly() && !voices.length)) {
          stopAutoCram();
          playBtn.textContent = 'Play Auto-Cram';
          phaseEl.textContent = 'No voice is available here. Use Next to study without sound.';
          resolve(false);
          return;
        }
        speechSynthesis.cancel();
        autoCramSpoke = true;
        const u = new SpeechSynthesisUtterance(text);
        u.rate = Number(rateEl.value);
        const chosen = voices.find(v => v.name === voiceEl.value) || voices[0];
        u.lang = chosen?.lang || 'en-US';
        if (chosen) u.voice = chosen;
        u.onend = () => resolve(token === autoCramToken);
        u.onerror = () => resolve(token === autoCramToken);
        speechSynthesis.speak(u);
      });
    }

    function pauseMs(ms, token) {
      return new Promise(resolve => setTimeout(() => resolve(token === autoCramToken), ms));
    }

    function renderCard() {
      const item = deck[index];
      if (!item) return;
      const letter = 'ABCD'[item.answer];
      const correctText = item.choices[item.answer];
      qidEl.textContent = `${item.id} (${index + 1} of ${deck.length})`;
      qEl.textContent = item.q;
      const isFlagged = flagged.has(item.id);
      flagBtn.textContent = isFlagged ? 'Flagged' : 'Flag for review';
      flagBtn.setAttribute('aria-pressed', String(isFlagged));
      if (revealed) {
        ansBoxEl.classList.remove('is-hidden');
        ansBoxEl.removeAttribute('role');
        ansBoxEl.removeAttribute('tabindex');
        ansLabelEl.textContent = `Correct answer (${letter})`;
        ansTextEl.textContent = correctText;
      } else {
        ansBoxEl.classList.add('is-hidden');
        ansBoxEl.setAttribute('role', 'button');
        ansBoxEl.tabIndex = 0;
        ansLabelEl.textContent = 'Answer hidden';
        ansTextEl.textContent = 'Think of the answer, then select here to reveal it.';
      }
      if (choicesToggleEl.checked) {
        choicesListEl.hidden = false;
        choicesListEl.innerHTML = item.choices.map((choice, ci) =>
          `<li class="${revealed && ci === item.answer ? 'is-correct' : ''}">${'ABCD'[ci]}. ${esc(choice)}</li>`).join('');
      } else {
        choicesListEl.hidden = true;
      }
    }

    function buildDeck() {
      stopAutoCram();
      playBtn.textContent = 'Play Auto-Cram';
      phaseEl.textContent = 'Ready';
      const sec = secEl.value;
      if (sec === 'ALL') {
        deck = [...allPool];
      } else if (sec === 'FLAGGED') {
        deck = allPool.filter(q => flagged.has(q.id));
        if (!deck.length) {
          deck = [allPool[0]];
          phaseEl.textContent = 'No flagged items yet';
        }
      } else {
        deck = allPool.filter(q => q.id.startsWith(sec));
      }
      if (shuffleEl.checked) {
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
      }
      index = 0;
      revealed = !hideEl.checked;
      renderCard();
    }

    async function runPlayback() {
      autoCramPlaying = true;
      const token = ++autoCramToken;
      playBtn.textContent = 'Pause';
      while (autoCramPlaying && token === autoCramToken && index < deck.length) {
        const item = deck[index];
        revealed = !hideEl.checked;
        renderCard();
        phaseEl.textContent = 'Reading question';
        if (!await speakText(item.q, token)) break;
        const thinkMs = Number(thinkEl.value) * 1000;
        if (thinkMs > 0) {
          phaseEl.textContent = `Pause (${thinkEl.value}s)`;
          if (!await pauseMs(thinkMs, token)) break;
        }
        revealed = true;
        renderCard();
        const reps = Number(repEl.value);
        const ans = item.choices[item.answer];
        for (let r = 1; r <= reps; r++) {
          if (token !== autoCramToken) break;
          phaseEl.textContent = `Speaking answer (${r} of ${reps})`;
          const prefix = r === 1 ? 'Answer: ' : 'Again, the answer is: ';
          if (!await speakText(prefix + ans, token)) break;
          if (r < reps && !await pauseMs(1200, token)) break;
        }
        if (token !== autoCramToken) break;
        phaseEl.textContent = `Next in ${betweenEl.value}s`;
        if (!await pauseMs(Number(betweenEl.value) * 1000, token)) break;
        if (index < deck.length - 1) {
          index++;
        } else {
          stopAutoCram();
          playBtn.textContent = 'Play Auto-Cram';
          phaseEl.textContent = 'Finished deck';
          break;
        }
      }
    }

    async function repeatOnce() {
      const wasPlaying = autoCramPlaying;
      stopAutoCram();
      playBtn.textContent = 'Play Auto-Cram';
      const token = ++autoCramToken;
      const item = deck[index];
      revealed = true;
      renderCard();
      const reps = Number(repEl.value);
      const ans = item.choices[item.answer];
      for (let r = 1; r <= reps; r++) {
        if (token !== autoCramToken) break;
        phaseEl.textContent = `Repeating (${r} of ${reps})`;
        if (!await speakText((r === 1 ? 'Answer: ' : 'Again: ') + ans, token)) break;
        if (r < reps) await pauseMs(1100, token);
      }
      // Another button or screen took over while the answer was read.
      if (token !== autoCramToken) return;
      phaseEl.textContent = 'Ready';
      if (wasPlaying) runPlayback();
    }

    byId('autocram-back').onclick = () => { stopAutoCram(); home(); };
    byId('autocram-cram').onclick = () => { stopAutoCram(); openCram(topicKeys.includes(secEl.value) ? secEl.value : 'T1'); };
    playBtn.onclick = () => {
      if (autoCramPlaying) {
        stopAutoCram();
        playBtn.textContent = 'Play Auto-Cram';
        phaseEl.textContent = 'Paused';
      } else {
        runPlayback();
      }
    };
    byId('autocram-prev').onclick = () => {
      const was = autoCramPlaying;
      stopAutoCram();
      phaseEl.textContent = 'Ready';
      if (index > 0) index--;
      revealed = !hideEl.checked;
      renderCard();
      if (was) runPlayback();
    };
    byId('autocram-next').onclick = () => {
      const was = autoCramPlaying;
      stopAutoCram();
      phaseEl.textContent = 'Ready';
      if (index < deck.length - 1) index++;
      revealed = !hideEl.checked;
      renderCard();
      if (was) runPlayback();
    };
    byId('autocram-repeat').onclick = repeatOnce;
    ansBoxEl.onclick = () => { revealed = true; renderCard(); };
    ansBoxEl.onkeydown = event => {
      if (revealed || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      ansBoxEl.click();
    };
    flagBtn.onclick = () => {
      const id = deck[index].id;
      if (flagged.has(id)) flagged.delete(id); else flagged.add(id);
      S.technicianCramFlags = [...flagged];
      save();
      renderCard();
    };
    secEl.onchange = buildDeck;
    shuffleEl.onchange = buildDeck;
    hideEl.onchange = () => { revealed = !hideEl.checked; renderCard(); };
    choicesToggleEl.onchange = renderCard;
    rateEl.oninput = () => { byId('autocram-rate-val').textContent = Number(rateEl.value).toFixed(2) + 'x'; };
    thinkEl.oninput = () => { byId('autocram-think-val').textContent = Number(thinkEl.value).toFixed(1) + 's'; };
    betweenEl.oninput = () => { byId('autocram-between-val').textContent = Number(betweenEl.value).toFixed(1) + 's'; };

    buildDeck();
    byId('autocram-heading').focus();
  }

  window.technicianVisuals = {open, openCram, openAutoCram, stopAutoCram};
}
