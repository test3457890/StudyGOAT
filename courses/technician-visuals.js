/* Technician picture guides adapted from the Ham Cram T1 and T5 prototypes. */
function installTechnicianVisuals({poolIsCurrent, stopPoolTimer, startDrill}) {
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
      <button type="button" id="cram-drill" class="primary" ${poolIsCurrent() ? '' : 'disabled'}>Start ${topic} drill</button>
      ${poolIsCurrent() ? '' : '<p>The drill is outside the pool validity period.</p>'}
    </section>`;
    document.getElementById('cram-topic').onchange = event => {
      openCram(event.target.value);
      document.getElementById('cram-topic').focus();
    };
    document.getElementById('cram-drill').onclick = () => startDrill(topic);
    document.getElementById('cram-heading').focus();
  }

  function formatStep(step) {
    const viz = step.triangle
      ? `<div class="radio-formula-cue" role="img" aria-label="${esc(step.triangle[0])} above ${esc(step.triangle[1])} and ${esc(step.triangle[2])}"><strong>${esc(step.triangle[0])}</strong><span>${esc(step.triangle[1])}</span><span>${esc(step.triangle[2])}</span></div>`
      : `<ul class="radio-visual-tiles">${step.visual.map(([label, cue, circuit]) =>
        `<li><strong>${esc(label)}</strong>${circuit ? `<div class="radio-circuit ${esc(circuit)}" aria-hidden="true"></div>` : ''}<span>${esc(cue)}</span></li>`).join('')}</ul>`;
    const formulas = step.formulas?.map(([name, equation, example]) =>
      `<details class="radio-formula"><summary>Find ${esc(name)}</summary><p><strong>${esc(equation)}</strong>${example ? `<br>${esc(example)}` : ''}</p></details>`).join('') || '';
    return {
      title: step.title,
      viz,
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
    window.studyUpgrades?.stop();
    screen = 'technicianvisual';
    LS = null;
    cur = null;
    quiz = null;
    activePrep = null;
    drawNav();
    const heading = topic + ' · ' + guide.title;
    view.innerHTML = `<section class="card radio-guide" aria-labelledby="radio-guide-title">
      <div class="row"><button type="button" onclick="home()">Back to Technician topics</button></div>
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
    drillButton.disabled = !poolIsCurrent();
    if (drillButton.disabled) {
      const notice = document.createElement('p');
      notice.className = 'hint';
      notice.textContent = 'The NCVEC drill is available during the pool validity period.';
      drillButton.after(notice);
    }
    document.getElementById('radio-guide-title').focus();
  }

  window.technicianVisuals = {open, openCram};
}
