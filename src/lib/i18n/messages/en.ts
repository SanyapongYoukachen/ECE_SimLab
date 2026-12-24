/**
 * English UI strings — the reference dictionary. `th.ts` is typed against
 * this shape, so a key added here fails the typecheck until it's translated.
 * Interpolated strings are functions; math notation (x[k], R1·R4, O(N log N))
 * and units stay inline in both languages.
 */
export const en = {
  common: {
    home: '← ECE Labsim',
    loading: 'Loading module…',
    exportLog: 'Export log',
    exportLogTitle: "Download this browser's interaction log as JSON",
    theme: {
      system: 'Theme: system',
      light: 'Theme: light',
      dark: 'Theme: dark',
      cycleHint: 'Activate to cycle theme.',
    },
    practice: {
      on: 'Predict first: on',
      off: 'Predict first: off',
      title:
        'Gate each module behind a random prediction question before unlocking it — for extra practice',
    },
    language: {
      /** The button names the language it switches TO, written in that language. */
      switchLabel: 'ไทย',
      ariaLabel: 'Switch language to Thai',
    },
    play: 'Play',
    pause: 'Pause',
    step: 'Step →',
    yes: 'Yes',
    no: 'No',
    prediction: {
      checkHeading: 'Check your understanding',
      correct: '— correct',
      notQuite: '— not quite',
      gateDialog: 'Predict before you explore',
      gateKicker: 'Predict first',
      gateRight: 'Watch it play out below to confirm.',
      gateWrong: 'Watch what actually happens below.',
      continue: 'Continue',
      tabsLabel: 'Module sections',
      tabExplore: 'Explore',
      progress: (answered: number, total: number) => `${answered}/${total}`,
      progressAria: (answered: number, total: number) => `${answered} of ${total} answered`,
      summary: (answered: number, total: number, correct: number) =>
        `Answered ${answered} of ${total} · ${correct} correct`,
      allDone: (correct: number, total: number) =>
        correct === total
          ? `All ${total} answered, all correct. Nicely done.`
          : `${correct} of ${total} correct. Review the ones you missed below, revisit them in the Explore tab, then retake the check.`,
      started: 'Started',
      finished: 'Finished',
      timeTaken: 'Time taken',
      duration: (h: number, m: number, s: number) =>
        h > 0 ? `${h} h ${m} min ${s} s` : m > 0 ? `${m} min ${s} s` : `${s} s`,
      nameLabel: 'Your name or student ID (sealed into the code)',
      namePlaceholder: 'e.g. Somchai 6510001',
      attemptCode: 'Attempt code',
      copy: 'Copy code',
      copied: 'Copied',
      verifyLink: 'Verify a code →',
      codeNote:
        'The code carries this score, finish time and name. Your teacher can paste it into the Verify page: if anything on a screenshot was changed, it will not match.',
      noLog:
        'This result was finished before attempt codes existed, so there is no time log. Retake the check to get one.',
      questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
      stepperHint: 'Choosing an answer moves on. Your score appears after the last question.',
      previous: '← Previous',
      next: 'Next →',
      resultsTitle: 'Your result',
      score: (correct: number, total: number) => `${correct} / ${total} correct`,
      yourAnswer: 'Your answer',
      correctAnswer: 'Correct answer',
      retake: 'Retake the check',
      ctaTitle: 'Done exploring?',
      ctaBody: (total: number) =>
        `Check your understanding with ${total} short questions on what you just saw.`,
      ctaButton: 'Start the check →',
      ctaResume: (answered: number, total: number) =>
        `You're part-way through the check: ${answered} of ${total} answered.`,
      ctaContinue: 'Continue the check →',
      ctaReview: 'See your result →',
      back: '← Back to explore',
    },
  },

  topic: {
    mistakes: 'Common mistakes',
    faq: 'Common questions',
    more: (module: string) => `More in ${module}`,
    hubIntro:
      'Pick a topic. Each one opens the simulator on that idea, with the theory, a worked example and common mistakes underneath.',
  },

  verify: {
    title: 'Verify an attempt code',
    intro:
      'Paste the attempt code from a student’s result and type their name or student ID exactly as they entered it. The code carries the real score and finish time.',
    codeLabel: 'Attempt code',
    nameLabel: 'Student’s name or ID (as entered on the result)',
    notACode: 'That isn’t an attempt code. Codes look like 7K3F9Q-X2H4M2-ABCD12.',
    valid: '✓ Genuine: this code was issued for this name and this result',
    invalid: '✗ Does not match',
    invalidHelp:
      'Either the name differs from the one entered on the result (check spelling), or the code was copied or changed. A result whose score or time was edited in a screenshot will not match its code.',
    module: 'Module',
    score: 'Score',
    scoreValue: (score: number, total: number) => `${score} / ${total} correct`,
    finished: 'Finished',
    timeTaken: 'Time taken',
    duration: (m: number, s: number) => `${m} min ${s} s`,
    limits:
      'Codes are checked in your browser; no results are stored on a server. They catch edited screenshots and borrowed results, but they are not a secure exam system.',
  },

  learning: {
    brandCaption: 'Your interactive engineering lab',
    library: 'Explore labs',
    howItWorks: 'How it works',
    skip: 'Skip to content',
    heroKicker: 'LESS THEORY ALONE. MORE HANDS-ON LEARNING.',
    heroIntro:
      'Turn equations into understanding. Experiment with circuits and signals, see what changes, and build your confidence one discovery at a time.',
    start: 'Start with the basics',
    browse: 'Browse all labs',
    noSetup: 'No installation',
    ownPace: 'Learn at your own pace',
    twoLanguages: 'English & Thai',
    previewLabel: 'THE VIRTUAL WORKBENCH',
    previewCaption: 'Change a value. See the connection.',
    voltage: 'Voltage',
    resistance: 'Resistance',
    current: 'Current',
    libraryKicker: 'A LITTLE CURIOSITY GOES A LONG WAY',
    libraryTitle: 'What will you explore today?',
    libraryIntro: 'Choose a lab and make the concepts click.',
    labCount: (count: number) => `${count} interactive labs`,
    filterLabel: 'Filter labs by subject',
    categories: {
      all: 'All labs',
      circuits: 'Circuits',
      signals: 'Signals & systems',
      devices: 'Electronics & sensors',
      power: 'Power & machines',
    },
    search: 'Search labs…',
    openLab: 'Open lab',
    noResults: 'No labs found',
    noResultsHint: 'Try a different keyword or explore another subject.',
    resetFilters: 'Show all labs',
    guideKicker: 'BUILT FOR YOUR NEXT “AHA!”',
    guideTitle: 'Learn by trying. Understand by seeing.',
    steps: [
      {
        title: 'Explore a concept',
        body: 'Start with a topic from your course, or try Ohm’s law if you’re new to circuits.',
      },
      {
        title: 'Make it your own',
        body: 'Move a slider, change a signal, and watch the simulation respond instantly.',
      },
      {
        title: 'Check your understanding',
        body: 'Try the short quiz, learn from the feedback, and explore again whenever you need.',
      },
    ],
    studentTip: 'New to circuits?',
    studentTipBody:
      'Start with voltage, current, and resistance. One resistor is all you need for your first discovery.',
    firstLab: 'Try your first experiment',
    footer: 'Made for curious minds. Built for learning by doing.',
    shareTip: 'Learning together? Copy a lab’s URL to share your experiment settings.',
    lessonKicker: 'YOUR INTERACTIVE CLASSROOM',
    lessonTools: 'Practice tools',
    lessonHint: 'Experiment, observe, then check your understanding.',
  },

  landing: {
    kicker: 'ECE Labsim',
    title: 'Circuit simulators and signal graphs, made visible',
    intro:
      "You can already do the algebra. These nine linked instruments are for the part algebra doesn't teach: what the operation actually does. Manipulate either representation and watch the other respond in real time.",
    modules: {
      convolution: {
        kicker: 'Module 1',
        title: 'Convolution',
        description:
          'Watch a kernel flip and slide across a signal, sample by sample, with the arithmetic shown live.',
      },
      fourier: {
        kicker: 'Module 2',
        title: 'Fourier transform explorer',
        description:
          'Move a frequency off a bin centre and watch — and hear — its peak smear across the spectrum.',
      },
      ac: {
        kicker: 'Module 3',
        title: 'AC circuits',
        description:
          'Start where electricity is made: a coil turning in a magnetic field. Then sine waves, RMS and phasors, R, L and C loads with lead, lag and power factor, and three-phase supply.',
      },
      circuits: {
        kicker: 'Module 4',
        title: 'DC circuits',
        description:
          "Ohm's law, series and parallel resistors and the voltage divider, then Thévenin and Norton equivalents and mesh and nodal analysis — drag V and R and watch every number respond.",
      },
      electronics: {
        kicker: 'Module 7',
        title: 'Electronics',
        description:
          'From the P/N junction to a working amplifier: watch the depletion region form, find a diode’s operating point, drive a transistor through its regions and make a signal bigger.',
      },
      sensors: {
        kicker: 'Module 5',
        title: 'Sensors: from physics to signal',
        description:
          'Watch photons and heat free electrons inside an LDR and a thermistor, then follow the signal through a voltage divider and an ADC to a measured number.',
      },
      simulator: {
        kicker: 'Module 6',
        title: 'Circuit simulator',
        description:
          'Animated current flow through a real circuit — starting with the Wheatstone bridge. More circuits land here in tabs as they’re added.',
      },
      actuators: {
        kicker: 'Module 8',
        title: 'Actuators',
        description:
          'An electrical signal becoming a mechanical switch: a relay whose armature snaps from its NC to its NO contact once the coil current is high enough.',
      },
      machines: {
        kicker: 'Module 9',
        title: 'Electrical machines',
        description:
          'Cut open a transformer, an induction motor, a DC machine, a stepping motor and a synchronous machine and watch them work. Then model each one as a circuit and use it on its performance curves.',
      },
    },
    footerUrl:
      'Every configuration — signal values, kernel, shift, window, amplitudes, frequencies, voltage, resistance — lives in the URL. Set it up, copy the link, and it reproduces exactly.',
    footerPractice1:
      'Every module opens unlocked, with a check-your-understanding prompt at the end — turn on',
    footerPracticeStrong: 'Predict first',
    footerPractice2:
      "in a module's header to switch to a stricter guess-before-you-see gate for extra practice. Running a live lecture? Append",
    footerPractice3: 'to any module URL to hide that prompt entirely.',
  },

  pages: {
    convolution: {
      title: 'Convolution: flip, slide, multiply, sum',
      tagline:
        'Drag the grey stems to edit the input. Scrub the shift to see the kernel flip and slide underneath it.',
    },
    fourier: {
      title: 'The Fourier transform: from waveform to spectrum',
      tagline:
        "Move the third component off a bin centre and watch its peak smear — that's leakage, not a bug.",
    },
    ac: {
      title: 'AC circuits: from the generator to three phase',
      tagline:
        'See how a generator makes a sine wave, what "220 V" really means, how R, L and C loads make current lead or lag, and why power grids use three phases.',
    },
    circuits: {
      title: "DC circuits: from Ohm's law to Thévenin and mesh analysis",
      tagline:
        'Five topics, from a single resistor to whole networks. Each opens the simulator on that idea, with the theory and a worked example underneath.',
    },
    electronics: {
      title: 'Electronics: from P/N junction to amplifier',
      tagline:
        'Four topics on semiconductor devices, each a live simulator with the theory and a worked example underneath.',
    },
    sensors: {
      title: 'Sensors: from physics to signal',
      tagline:
        'A sensor is a physical measurement. Follow one from start to finish: light or heat frees electrons, the resistance falls, a divider turns that into a voltage, and an ADC turns the voltage into a number.',
    },
    simulator: {
      title: 'Circuit simulator',
      tagline:
        'Watch current actually flow through the circuit. Pick a circuit from the tabs; more are coming.',
    },
    actuators: {
      title: 'Actuators: motion and switching from an electrical signal',
      tagline:
        'A relay, shown as both its circuit symbol and its inside. The DC motor and stepping motor now live in Electrical machines.',
    },
    machines: {
      title: 'Electrical machines: see inside, then model and use them',
      tagline:
        'Each chapter opens a real machine cut open and moving, explains the one idea that makes it work, models it as a circuit and puts it to work on its performance curves.',
    },
  },

  /**
   * Server-rendered "About" text under each module: what a search engine
   * reads (the module itself renders client-side), written for students.
   * th.ts must keep the same number of points and FAQ entries.
   */
  about: {
    heading: 'About this simulator',
    whatHeading: 'What you can do here',
    conceptsHeading: 'Concepts covered',
    faqHeading: 'Common questions',
    convolution: {
      intro:
        'This convolution visualizer shows discrete-time convolution the way it is taught by hand: flip the kernel h, slide it across the input x, multiply the overlapping samples and add them up. Every step of y[n] = Σ x[k]·h[n−k] is drawn on the signal graph and written out as arithmetic.',
      points: [
        'Scrub or play the shift n and watch the flipped kernel slide under the input signal.',
        'Drag any input sample to edit the signal and see the output update instantly.',
        'Compare kernels: moving average, triangular, exponential decay and the difference [1, −1].',
        'Check the output length N + M − 1 and see which samples overlap at every shift.',
      ],
      concepts: [
        'Discrete convolution',
        'Impulse response',
        'Moving-average filter',
        'Commutativity',
        'Output length N + M − 1',
      ],
      faq: [
        {
          q: 'How do you compute a convolution graphically?',
          a: 'Flip h[k] to get h[−k], shift it by n to get h[n−k], multiply it sample by sample with x[k], and sum the products. Repeat for every n. The simulator animates exactly these four steps.',
        },
        {
          q: 'Why is the output longer than the input?',
          a: 'The kernel starts overlapping the input before the first sample and stops after the last, so an N-sample input convolved with an M-sample kernel gives N + M − 1 output samples.',
        },
      ],
    },
    fourier: {
      intro:
        'This Fourier transform explorer plots a signal in the time domain and its FFT magnitude spectrum side by side. Move a frequency off an FFT bin and watch its peak smear into spectral leakage; switch window functions to see how tapering the signal trades main-lobe width for lower sidelobes. You can listen to the tones as well.',
      points: [
        'Build a signal from three sinusoids and see each one appear as a spectral peak.',
        'Slide one frequency between FFT bins to see spectral leakage appear and disappear.',
        'Compare rectangular, Hann, Hamming and Blackman windows on a decibel scale.',
        'Play the combined tones through your speakers with Web Audio.',
      ],
      concepts: [
        'Discrete Fourier transform (DFT) and FFT',
        'FFT bins and bin spacing',
        'Spectral leakage',
        'Window functions',
        'Nyquist frequency',
      ],
      faq: [
        {
          q: 'What is spectral leakage?',
          a: 'When a sinusoid does not complete a whole number of cycles in the FFT window, the hard cut at the window edges spreads its energy into neighbouring bins. Its single peak becomes a smeared hump.',
        },
        {
          q: 'Why use a window function before the FFT?',
          a: 'Tapering the signal to zero at both ends (Hann, Hamming, Blackman) greatly reduces the far sidelobes that leakage creates, at the cost of a slightly wider main peak.',
        },
      ],
    },
    ac: {
      intro:
        'This AC circuit simulator starts where electricity is made: a coil turning in a magnetic field, with the generated sine wave drawn as it turns. It then takes a single sine wave apart (peak, RMS and the rotating phasor), connects R, L and C loads so you can watch current lead or lag and read the power factor, and ends with three-phase supply: star and delta, line and phase voltage, and the neutral.',
      points: [
        'See why Vrms = Vp/√2 for a sine wave, and why that rule fails for square and triangle waves.',
        'Watch a rotating phasor trace out the sine wave in real time.',
        'Connect R, L, C, RL, RC or RLC loads and read the phase angle, impedance and power factor.',
        'Follow v(t), i(t) and p(t) together, and find series resonance where X_L = X_C.',
        'Turn an AC generator by hand and see Faraday’s law make the sine wave: E = N·B·A·ω, f = P·n/120.',
        'Explore three-phase power: line voltage √3 × phase voltage, star and delta, neutral current and constant power.',
      ],
      concepts: [
        'AC generator (alternator)',
        'Faraday’s law of induction',
        'Three-phase power',
        'Star (Y) and delta (Δ) connection',
        'RMS and peak voltage',
        'Phasors and phase angle',
        'Impedance Z = R + jX',
        'Power factor (leading and lagging)',
        'Real, reactive and apparent power',
        'Series RLC resonance',
      ],
      faq: [
        {
          q: 'How do you calculate RMS voltage?',
          a: 'Square the waveform, average it over one period, and take the square root. For a sine wave this gives Vrms = Vp/√2, so 220 V mains has a peak of about 311 V.',
        },
        {
          q: 'What does a lagging power factor mean?',
          a: 'In an inductive load such as a motor, the current peaks after the voltage. Only the in-phase part of the current delivers real power; the rest is reactive. Adding capacitance brings the power factor back toward 1.',
        },
        {
          q: 'How does an AC generator produce a sine wave?',
          a: 'A coil turning in a magnetic field sees its flux linkage change as N·B·A·cos θ. By Faraday’s law the induced EMF is the rate of change of that flux, e = N·B·A·ω·sin θ, so a steadily turning coil produces a sine wave. Its frequency is f = P·n/120 for P poles at n rpm: 50 Hz from 2 poles at 3000 rpm.',
        },
        {
          q: 'Why is line voltage √3 times phase voltage in three phase?',
          a: 'The phase voltages are 120° apart, so the difference between two of them, the line voltage, is √3 times longer and leads by 30°. That is why the same supply is quoted as 230/400 V.',
        },
      ],
    },
    circuits: {
      intro:
        "This DC circuit simulator links a live schematic to the numbers behind it. Drag the source voltage and resistances and watch Ohm's law, series and parallel resistors and the voltage divider respond together. Then go further: reduce a network to its Thévenin or Norton equivalent, and solve a two-source circuit by mesh analysis and by nodal analysis, with every equation filled in.",
      points: [
        "Explore Ohm's law with a live I-V graph and operating point.",
        'Switch between series and parallel resistors and compare the power each one dissipates.',
        'Build a voltage divider and see Vout move as the resistor ratio changes.',
        'Find a Thévenin and Norton equivalent step by step, and see the load current stay the same in all three circuits.',
        'Find the load that draws maximum power, RL = Rth, on a live power curve.',
        'Solve the same circuit by mesh (KVL) and nodal (KCL) analysis and compare the equations.',
      ],
      concepts: [
        "Ohm's law V = IR",
        'Series and parallel resistance',
        'Voltage divider',
        'Thévenin equivalent',
        'Norton equivalent',
        'Maximum power transfer',
        'Mesh analysis',
        'Nodal analysis',
      ],
      faq: [
        {
          q: 'What stays the same in series and parallel circuits?',
          a: 'Resistors in series carry the same current; resistors in parallel have the same voltage across them.',
        },
        {
          q: 'How does a voltage divider work?',
          a: 'Two resistors in series split the source voltage in proportion to their resistance: Vout = V × R2 / (R1 + R2).',
        },
        {
          q: 'How do you find a Thévenin equivalent circuit?',
          a: 'Vth is the open-circuit voltage at the terminals. Rth is the resistance seen into the terminals with every independent source switched off: voltage sources become wires, current sources open circuits. The Norton equivalent is a current source IN = Vth/Rth in parallel with the same Rth.',
        },
        {
          q: 'Should I use mesh analysis or nodal analysis?',
          a: 'Both give the same answer. Mesh analysis needs one KVL equation per window of the circuit; nodal analysis needs one KCL equation per node apart from ground. Pick the method with fewer unknowns.',
        },
      ],
    },
    electronics: {
      intro:
        'This electronics simulator builds up semiconductor devices one step at a time: the P/N junction and its depletion region, the diode and its I-V curve, the bipolar transistor and its three regions, and finally a common-emitter amplifier that turns a few millivolts into volts.',
      points: [
        'Watch holes, electrons and fixed ions form a depletion region, and see bias change the barrier and band diagram.',
        'Find a diode’s operating point with a load line, and compare the ideal, 0.7 V and exponential models.',
        'Drive an NPN transistor from cutoff through the active region into saturation on its output curves.',
        'Bias a common-emitter amplifier, read its gain, and push it into distortion and clipping.',
      ],
      concepts: [
        'P-N junction',
        'Depletion region',
        'Diode I-V curve',
        'LED forward voltage',
        'BJT regions',
        'Common-emitter amplifier',
      ],
      faq: [
        {
          q: 'What is the difference between a diode and a transistor?',
          a: 'A diode is one P/N junction: it lets current flow one way. A bipolar transistor is two junctions sharing a thin base: a small base current controls a much larger collector current, so it can switch and amplify.',
        },
        {
          q: 'Why does an amplifier need biasing?',
          a: 'The transistor only amplifies in its active region. Biasing sets a quiet operating point in the middle of that region so the signal can swing both up and down without reaching cutoff or saturation.',
        },
      ],
    },
    sensors: {
      intro:
        'This sensor simulator shows how a light-dependent resistor (LDR) and an NTC thermistor turn a physical quantity into an electrical signal. Inside the material, photons or heat free electrons; outside, a voltage divider turns the changing resistance into a voltage, and a 10-bit ADC turns that voltage into the number a microcontroller reads.',
      points: [
        'Watch photons free electrons in an LDR, and see why infrared below the band gap frees none.',
        'Heat a thermistor and watch the lattice shake and electrons break free, with kT and the activation energy to scale.',
        'Follow the electron flow around a voltage divider and read Vout on a 10-bit ADC.',
        'Play a day–night or heat–cool cycle and watch the physical and electrical signals move together.',
      ],
      concepts: [
        'Photoconductivity',
        'Band gap and photon energy',
        'NTC thermistor',
        'Voltage divider',
        'Analog-to-digital conversion',
        'Sensor resolution',
      ],
      faq: [
        {
          q: 'How does an LDR (photoresistor) work?',
          a: 'An LDR is a film of cadmium sulfide. Each photon it absorbs frees one electron, so brighter light means more free electrons and a lower resistance, from about a megohm in darkness to a few hundred ohms in sunlight. Photons below the band gap energy, such as infrared, free none.',
        },
        {
          q: 'Why does a thermistor’s resistance decrease with temperature?',
          a: 'In an NTC thermistor’s metal-oxide semiconductor, electrons need about 0.34 eV to break free. Thermal energy kT is only about 26 meV at room temperature, so only a small, exponentially temperature-dependent fraction escape. Warm it up and many more escape, so the resistance falls by about 4 % per °C.',
        },
        {
          q: 'How do you connect a sensor to a microcontroller?',
          a: 'Put the resistive sensor in a voltage divider with a fixed resistor of similar value. The divider turns the resistance into a voltage, and the microcontroller’s ADC turns the voltage into a number. Firmware then runs the calibration curve backwards to get lux or °C.',
        },
      ],
    },
    simulator: {
      intro:
        'This Wheatstone bridge circuit simulator animates current flowing through all four arms and the galvanometer, and shows the output voltage Vo = VB − VC as you change the resistors. Sensing mode turns it into a real measurement bridge: quarter, half and full bridges built from light-dependent resistors, thermistors, Pt100 RTDs and strain gauges.',
      points: [
        'Balance the bridge and watch the galvanometer current fall to zero at R1·R4 = R2·R3.',
        'See the output voltage Vo at the galvanometer change live as each resistor moves.',
        'Measure light, temperature and strain with LDR, NTC thermistor, RTD and strain gauge sensors.',
        'Compare quarter, half and full bridge sensitivity (×1, ×2, ×4) and linearity.',
      ],
      concepts: [
        'Wheatstone bridge balance',
        'Bridge output voltage',
        'Resistive sensors',
        'Strain gauge bridges',
        'Quarter, half and full bridges',
      ],
      faq: [
        {
          q: 'When is a Wheatstone bridge balanced?',
          a: 'When R1·R4 = R2·R3. The two dividers then give the same voltage, so no current flows through the galvanometer, whatever its own resistance.',
        },
        {
          q: 'What is the difference between a quarter, half and full bridge?',
          a: 'They use one, two or four active sensor arms. With the partners changing in opposite directions, the output is about V/4, V/2 and V times ΔR/R, and the half and full bridges are linear.',
        },
      ],
    },
    actuators: {
      intro:
        'This actuator simulator shows how an electrical signal becomes switching: a relay whose contacts snap over once the coil current clears its pull-in threshold. The DC motor and stepping motor, which used to be here, are now chapters of the Electrical machines module.',
      points: [
        'Raise the coil voltage and watch the relay stay put until the coil current reaches its pull-in value, then snap over.',
        'Compare a relay’s circuit symbol with its internal structure as the coil pulls the armature from NC to NO.',
      ],
      concepts: [
        'Relay coil and armature',
        'Pull-in current',
        'NO and NC contacts',
        'Coil resistance and power',
      ],
      faq: [
        {
          q: 'Why does a relay need a minimum pull-in current?',
          a: 'The coil has to generate enough magnetic force to physically pull the armature against its return spring. Below that pull-in current the spring wins and the contacts stay at rest; above it, the armature snaps over.',
        },
        {
          q: 'Where did the DC motor and stepping motor go?',
          a: 'They moved to the Electrical machines module, as the DC machine and stepping motor chapters, with a cutaway of each machine, its equivalent circuit and its performance curves. Old links redirect there.',
        },
      ],
    },
    machines: {
      intro:
        'This electrical machines simulator opens each machine up and sets it running: the transformer, with its laminated core, windings and flux in motion; the induction motor, with its rotating field and squirrel-cage rotor; the DC machine, with its commutator and brushes; the stepping motor, with its magnet rotor locking to the energised poles; and the synchronous machine, with its DC-excited rotor locked to the rotating field. Follow one path through every chapter: see the real machine, see why it works, model it as an equivalent circuit and use that model on the machine’s performance curves.',
      points: [
        'Drag the windings of a transformer and see the turns ratio set the output voltage.',
        'Run the open-circuit and short-circuit tests and turn the readings into an equivalent circuit.',
        'Build a rotating field from three phases, then load an induction motor and watch the slip grow.',
        'Drag the load line across the torque–speed curve and compare direct-on-line, star-delta and soft starting.',
        'Turn a DC coil by hand with slip rings, then with a commutator, and see the torque stop reversing.',
        'Switch a DC shunt machine from motor to generator and watch the armature current reverse.',
        'Step a stepping motor one pulse at a time, then step it too fast under load and watch it lose steps.',
        'Drag a synchronous generator’s phasor diagram, read its V-curves, and close the breaker to put it on the grid.',
      ],
      concepts: [
        'Faraday’s law and E = 4.44 f N Φ',
        'Equivalent circuit and referral',
        'Open- and short-circuit tests',
        'Voltage regulation and efficiency',
        'Rotating magnetic field and slip',
        'Torque–speed curve and starting',
        'Commutation, Ea = kΦω and T = kΦIa',
        'Shunt, series and compound DC machines',
        'Step angle, holding and pull-out torque',
        'Load angle, excitation and synchronising',
      ],
      faq: [
        {
          q: 'Why does a transformer not work on DC?',
          a: 'A transformer works by a changing flux inducing a voltage in the secondary. DC makes a steady flux, so nothing is induced once the current settles, and only the winding’s small resistance limits the current, which can burn the winding out.',
        },
        {
          q: 'Why does an induction motor never reach synchronous speed?',
          a: 'Its rotor currents are induced by the field sweeping past the rotor bars. At synchronous speed the bars would move with the field, nothing would be induced and there would be no torque, so under any load the rotor runs a little slower: that difference is the slip.',
        },
        {
          q: 'Why does a DC motor draw so much current when it starts?',
          a: 'At standstill it makes no back EMF (Ea = kΦω = 0), so only the small armature resistance limits the current. A starter adds series resistance until the motor speeds up.',
        },
        {
          q: 'Why does a stepping motor lose steps at high speed?',
          a: 'Its windings are inductive, so at a high step rate the current cannot rise before the phase is switched off. With less current there is less torque, and once the load needs more than the motor can pull, the rotor falls behind the field.',
        },
        {
          q: 'What does the field current of a synchronous generator control?',
          a: 'Once it is on the grid, its reactive power. The turbine sets the real power; more field current makes the machine over-excited, so it supplies reactive power at a lagging power factor, and less makes it under-excited.',
        },
      ],
    },
  },

  convolution: {
    legendX: 'x[k] — drag a stem to edit it',
    legendH: 'h[n−k] — the kernel, flipped and shifted',
    inputAria: (n: number) =>
      `Input signal and flipped kernel at shift n=${n}. Use arrow keys to select and edit a sample.`,
    legendY: 'y[n] — solid = computed, faint = not yet reached',
    outputLength: (len: number) => `length = N + M − 1 = ${len}`,
    outputAria: (len: number, n: number, yn: string) =>
      `Output signal y[n], ${len} samples total. Currently showing shift n=${n}, y[${n}] = ${yn}.`,
    noOverlap: '(no overlap yet)',
    liveText: (n: number, last: number, expression: string) =>
      `Shift n=${n} of ${last}. ${expression}`,
    currentShift: 'Current shift',
    shiftSlider: 'Shift n',
    kernel: 'Kernel',
    flipped: 'flipped',
    kernels: {
      rect: {
        label: 'Rectangular',
        note: 'An unweighted moving average — every sample in the window counts equally.',
      },
      tri: {
        label: 'Triangular',
        note: 'A weighted average that favours the centre sample — smoother than the rectangular kernel.',
      },
      expo: {
        label: 'Exponential decay',
        note: 'Weights recent samples most heavily — the impulse response of a simple RC-style filter.',
      },
      diff: {
        label: 'Difference [1, −1]',
        note: 'Not a smoother: it responds to change, not level. Constant regions of x collapse to zero.',
      },
    },
  },

  fourier: {
    windows: {
      rect: 'Rectangular',
      hann: 'Hann',
      hamming: 'Hamming',
      blackman: 'Blackman',
    },
    liveText: (freq: string, onBin: boolean, window: string) =>
      `Component 3 at ${freq} Hz, ${onBin ? 'on a bin centre' : 'between bins — leakage visible'}. Window: ${window}.`,
    onBin: (bin: string) => `Component 3 sits exactly on a bin (${bin} Hz) — a single clean peak.`,
    offBin: (bin: string) =>
      `Component 3 sits between bins (nearest: ${bin} Hz) — this is spectral leakage, a consequence of the finite observation window, not a bug.`,
    binSpacing: 'Bin spacing',
    nyquist: 'Nyquist limit',
    component3: 'Component 3',
    onBinQ: 'On a bin?',
    amp1: 'Amplitude 1 (250 Hz, fixed)',
    amp2: 'Amplitude 2 (625 Hz, fixed)',
    amp3: 'Amplitude 3',
    freq3: 'Frequency 3',
    snap: 'Snap to nearest bin',
    hear: 'Hear the three tones combined',
    windowFunction: 'Window function',
    rectNote:
      'Rectangular is really no window at all — a hard cutoff at the edges of the observation, which is what causes leakage in the first place.',
    taperNote:
      'Tapering the signal toward zero at both edges before transforming reduces (but never fully removes) leakage.',
    spectrumAxis: 'vertical axis: dB, full scale = 0',
    aboveThreshold: 'bins above threshold',
    rectReference: 'rectangular-window reference',
    trueFreq: "component 3's true frequency",
    spectrumAria:
      'Magnitude spectrum of the observed signal, in decibels relative to full scale, versus frequency in Hertz.',
    observed: 'observed signal (sum of 3 components)',
    windowed: 'after windowing — tapered at the edges',
    timeAria: (n: number) =>
      `Time-domain signal, ${n} samples, built from three sinusoidal components.`,
  },

  ac: {
    modeLabel: 'Section',
    modes: {
      generator: 'Generator',
      sine: 'Sine wave & RMS',
      load: 'RLC load & power factor',
      threephase: 'Three phase',
    },
    gen: {
      nextLead:
        'A power-station generator works the same way, turned inside out: a DC-excited rotor spins inside a three-phase stator. See it in ',
      nextLink: 'the synchronous machine chapter',
      intro:
        'Electricity is made by turning a coil in a magnetic field. As the coil turns, the flux through it rises and falls as N·B·A·cos θ, and Faraday’s law turns that changing flux into a voltage: e = N·B·A·ω·sin θ. A steadily turning coil therefore gives a sine wave. Drag the rotor to turn it by hand.',
      machineTitle: (poles: number) => `${poles}-pole AC generator`,
      machineSub: (b: string) => `end view along the shaft · B = ${b} T`,
      drag: 'drag the rotor to step through the cycle',
      circuitLabel: 'slip rings → armature Ra → load R',
      machineAria: (poles: number, peak: string) =>
        `End view of a ${poles}-pole generator: the coil turns between the poles; dot and cross marks show the current direction in each coil side. Peak EMF ${peak}.`,
      circuitAria: (ra: number, rl: number) =>
        `External circuit: slip rings carry the coil's current through armature resistance ${ra} ohms to a ${rl} ohm load.`,
      slowMotion: (ratio: string) => `shown in slow motion, 1 : ${ratio}`,
      stopped: 'speed is 0 rpm: no motion, no voltage',
      waveTitle: 'Output waveform',
      legendE: 'e(t) generated',
      legendV: 'v(t) terminal',
      legendI: 'i(t) load',
      waveAxis: 'ωt: 2 cycles, marker = now',
      waveAria: (peak: string, v: string, i: string, f: string) =>
        `Two cycles of generated EMF (peak ${peak}), terminal voltage (${v} rms) and load current (${i} rms) at ${f}; a marker shows the rotor's present angle.`,
      stepBack: '◀ −15°',
      stepForward: '+15° ▶',
      polesLabel: 'Poles',
      polesOption: (p: number) => `${p} poles (${p / 2} pair${p > 2 ? 's' : ''})`,
      presetLabel: 'Preset',
      presets: {
        custom: 'Custom…',
        grid50: 'Power station, 50 Hz (2 poles, 3000 rpm)',
        grid60: 'Power station, 60 Hz (2 poles, 3600 rpm)',
        four: '4 poles at 1500 rpm (still 50 Hz)',
        hydro: 'Hydro, 12 poles at 500 rpm',
        crank: 'Hand crank, 120 rpm (2 Hz)',
      },
      showCalc: 'Show calculations',
      hideCalc: 'Hide calculations',
      statPeak: 'Peak EMF',
      statRmsEmf: 'RMS EMF',
      statTerminal: 'Terminal V (rms)',
      statFreq: 'Frequency',
      statCurrent: 'RMS current',
      statPower: 'Load power',
      statPeriod: 'Period',
      statTorque: 'Shaft torque',
      turns: 'Turns N',
      flux: 'Flux density B',
      area: 'Coil area A',
      speed: 'Speed n',
      load: 'Load R',
      armature: 'Armature Ra',
      explain:
        'Why a sine? The EMF depends on how fast the flux changes, not on how much flux there is. When the coil faces the poles (θ = 0°) the flux is largest but momentarily not changing, so e = 0. A quarter turn later the coil lies along the field: no flux through it, but it is changing fastest, so e is at its peak. More turns, a stronger field, a bigger coil or a faster spin all raise the voltage; only the speed and the number of poles set the frequency.',
      live: (e: string, f: string, p: string) => `Generator: ${e} rms at ${f}, delivering ${p}.`,
    },
    three: {
      intro:
        'Power stations use three coils 120° apart instead of one, so the generator produces three sine voltages 120° apart. Three wires (plus a neutral) then carry the same power as six wires would in single phase, and a balanced load draws perfectly steady power.',
      connLabel: 'Load connection',
      conn: { wye: 'Star (Y)', delta: 'Delta (Δ)' },
      machineTitle: 'Generator: a spinning magnet, three fixed coils',
      machineAria:
        'A magnet spins inside three stator coils a, b and c spaced 120 degrees apart; dot and cross marks show each coil’s current direction.',
      phasorTitle: 'Phasors: three voltages 120° apart',
      phasorAria: (vph: string, vl: string, phi: string) =>
        `Phasor diagram: Va, Vb and Vc of ${vph} each, 120 degrees apart; line voltage Vab ${vl}; currents lag by ${phi}.`,
      connTitle: 'How the loads connect',
      connAria: (name: string) => `${name} connection of three loads to lines A, B and C.`,
      starPoint: 'star point',
      noNeutral: 'Δ: no neutral',
      loadCaption: 'three loads, R + jX each',
      panelV: 'phase voltages va, vb, vc',
      panelI: 'line currents ia, ib, ic (grey: neutral)',
      panelP: 'total power p(t) = Σ v·i',
      lagging: 'lagging',
      live: (vl: string, il: string, p: string) =>
        `Three phase: line voltage ${vl}, line current ${il}, total power ${p}.`,
      waveAria: (vph: string, p: string) =>
        `Three phase voltages of ${vph} rms, 120 degrees apart; line currents; total power, averaging ${p}.`,
      insightBalanced:
        'Balanced: at every instant the three currents add up to zero, so the neutral carries nothing, and the total power p(t) is a flat line. That is why three-phase motors run smoothly, while single-phase power pulses at twice the supply frequency.',
      insightUnbalanced: (iN: string) =>
        `Unbalanced: phase A's load differs, so the currents no longer cancel. The difference, ${iN}, returns through the neutral, and the total power now ripples.`,
      insightDelta: (iph: string, il: string) =>
        `Delta: each load sits across a line voltage (√3 × the phase voltage), and each line current is the difference of two load currents: ${iph} in each load gives ${il} in each line, √3 times more when balanced. There is no neutral.`,
      statVph: 'Phase voltage (line–neutral)',
      statVl: 'Line voltage (line–line)',
      statIl: 'Line current (A)',
      statIph: 'Load current (phase A)',
      statIn: 'Neutral current',
      statP: 'Total real power P',
      statQ: 'Total reactive power Q',
      statPf: 'Power factor',
      statS: 'Apparent power S',
      statFreq: 'Frequency',
      sliderV: 'Phase voltage (rms)',
      sliderF: 'Frequency f',
      sliderR: 'Load R per phase',
      sliderX: 'Load reactance X per phase (inductive)',
      sliderUnb: 'Phase A load vs B and C (1 = balanced)',
      balance: 'Balance the load',
    },
    // Sine-wave section
    shapeLabel: 'Waveform',
    shapes: { sine: 'Sine', square: 'Square', triangle: 'Triangle' },
    peak: 'Peak voltage Vp',
    frequency: 'Frequency f',
    phase: 'Phase φ',
    statPeak: 'Peak Vp',
    statPeakToPeak: 'Peak-to-peak Vpp',
    statRms: 'RMS Vrms',
    statRectified: 'Average of |v|',
    statCrest: 'Crest factor Vp/Vrms',
    statPeriod: 'Period T = 1/f',
    statOmega: 'Angular frequency ω = 2πf',
    statRule: 'Vp/√2',
    ruleHolds: 'equals Vrms: true for a sine',
    ruleFails: 'not Vrms: the √2 rule is sine-only',
    panelV: 'v(t)',
    panelV2: 'v²(t): its average is Vrms²',
    rmsLine: '±Vrms',
    meanSquare: 'mean of v²',
    rmsExplain:
      'RMS means root of the mean of the square: square the waveform (every part becomes positive), average it over one period, take the square root. For a sine the average of v² is exactly half of Vp², so Vrms = Vp/√2. A resistor fed Vrms of DC heats up exactly as much as it does on this AC.',
    phasorTitle: 'Phasor: a rotating arrow whose height is v(t)',
    phasorNote:
      'Animation slowed to about one turn every 2 s; the real wave turns f times per second.',
    notSine:
      'Phasors only describe pure sine waves. A square or triangle wave is a sum of many sines (see the Fourier module), so it has no single rotating arrow.',
    sineAria: (shape: string, peak: string, rms: string, f: string) =>
      `${shape} wave, peak ${peak}, RMS ${rms}, frequency ${f}. Upper plot v(t) with ±RMS lines; lower plot v squared with its mean.`,
    phasorAria: (angle: string) =>
      `Phasor diagram: an arrow rotating anticlockwise, its vertical projection tracing the sine wave. Phase ${angle}.`,
    // Load section
    loadLabel: 'Load (series)',
    loads: { r: 'R', l: 'L', c: 'C', rl: 'RL', rc: 'RC', rlc: 'RLC' },
    sourceRms: 'Source voltage Vrms',
    resistance: 'Resistance R',
    inductance: 'Inductance L',
    capacitance: 'Capacitance C',
    tuneResonance: (f0: string) => `Tune to resonance (${f0})`,
    statZ: 'Impedance Z = R + jX',
    statZMag: '|Z|',
    statTheta: 'Phase angle θ',
    statI: 'Current Irms',
    statPf: 'Power factor cos θ',
    statP: 'Real power P',
    statQ: 'Reactive power Q',
    statS: 'Apparent power S',
    statXl: 'X_L = ωL',
    statXc: 'X_C = 1/(ωC)',
    statVr: 'V_R',
    statVl: 'V_L',
    statVc: 'V_C',
    statF0: 'Resonance f₀',
    lagging: 'lagging',
    leading: 'leading',
    unity: 'unity',
    panelI: 'i(t)',
    panelP: 'p(t) = v·i',
    averageP: 'P (average)',
    returned: 'negative: energy flowing back to the source',
    lagText: (deg: string) => `current lags voltage by ${deg}`,
    leadText: (deg: string) => `current leads voltage by ${deg}`,
    inPhaseText: 'current in phase with voltage',
    phasorLoadTitle: 'Phasors: V and I',
    phasorScale: 'V and I drawn to separate scales; the angle between them is what matters.',
    triangleTitle: 'Power triangle',
    loadHow: {
      r: 'A resistor turns every joule into heat. Current rises and falls with the voltage, in phase (θ = 0), so p(t) never goes negative and the power factor is 1.',
      l: 'An inductor opposes changes in current, so the current peaks a quarter cycle after the voltage: it lags by 90°. Energy is stored in the magnetic field and handed back every half cycle, so the average power is zero; it is all reactive (Q > 0).',
      c: 'A capacitor has to charge before its voltage can rise, so the current peaks a quarter cycle before the voltage: it leads by 90°. Energy is stored in the electric field and returned, so the average power is zero; Q < 0.',
      rl: 'Motors, transformers and fluorescent ballasts look like R plus L: the current lags by θ between 0° and 90°. Only the in-phase part of the current does work (P); the rest sloshes back and forth (Q). That is a lagging power factor.',
      rc: 'An RC load draws a leading current: θ between 0° and −90°. Capacitors are added across inductive loads on purpose to cancel their lagging Q; that is power-factor correction.',
      rlc: 'In series RLC, X_L and X_C pull in opposite directions. Below resonance the capacitor wins (leading); above it, the inductor wins (lagging). At f₀ they cancel exactly: Z = R, the current is largest, the power factor is 1, and V_L and V_C can each be far larger than the source voltage.',
    },
    loadAria: (load: string, theta: string, pf: string) =>
      `${load} load. Voltage, current and instantaneous power over two cycles. Phase angle ${theta}, power factor ${pf}.`,
    phasorLoadAria: (relation: string) => `Phasor diagram of V and I: ${relation}.`,
    triangleAria: (p: string, q: string, s: string) =>
      `Power triangle: real power ${p} along the bottom, reactive power ${q} upright, apparent power ${s} along the hypotenuse.`,
    liveSine: (rms: string, peak: string) => `RMS ${rms}, peak ${peak}.`,
    liveLoad: (i: string, relation: string, pf: string) =>
      `Current ${i}, ${relation}, power factor ${pf}.`,
  },

  electronics: {
    navLabel: 'Topic',
    modes: { pn: 'P/N junction', diode: 'Diode', bjt: 'Transistor (BJT)', amp: 'CE amplifier' },
    pn: {
      intro:
        'Left: P-type silicon, full of holes (red rings). Right: N-type, full of free electrons (blue dots). Between them, the depletion region holds only fixed ions, and their field stops more carriers crossing. Slide the bias to push the barrier down or up.',
      insight: {
        forward:
          'Forward bias: the applied voltage works against the built-in field, so the barrier drops, the depletion region narrows, and carriers diffuse across in large numbers. The current grows exponentially with voltage.',
        reverse:
          'Reverse bias: the applied voltage adds to the barrier, so the depletion region widens and the field grows. Only a tiny trickle of minority carriers, generated by heat, is swept across.',
        zero: 'No bias: diffusion of carriers across the junction is exactly balanced by the built-in field pushing them back. No net current flows.',
      },
      statVbi: 'Built-in potential Vbi',
      statBarrier: 'Barrier q(Vbi − Va)',
      statW: 'Depletion width W',
      statEmax: 'Peak field Emax',
      statXp: 'Into P side, xp',
      statXn: 'Into N side, xn',
      statMinority: 'Electrons in P (minority)',
      statCurrent: 'Current I / Is',
      sliderVa: 'Applied bias Va (P relative to N)',
      sliderNa: 'P-side doping Na',
      sliderNd: 'N-side doping Nd',
      pLabel: (d: string) => `P-type · Na = ${d}`,
      nLabel: (d: string) => `N-type · Nd = ${d}`,
      widthLabel: (w: string) => `depletion width W = ${w}`,
      legend: '○ hole   ● electron   ⊖ acceptor ion   ⊕ donor ion',
      canvasAria: (w: string, va: string) =>
        `P/N junction at ${va} V bias: holes on the P side, electrons on the N side, and a depletion region ${w} wide holding fixed ions.`,
      barrier: (v: string) => `barrier ${v} eV`,
      bandTitle: 'Energy bands across the junction (electron energy, eV)',
      fieldTitle: (e: string) => `Electric field |E(x)|, peak ${e} kV/cm`,
      bandAria: (v: string, e: string) =>
        `Band diagram: conduction and valence bands bend by ${v} eV across the junction; the electric field peaks at ${e} kV/cm.`,
    },
    diode: {
      intro:
        'A source drives current through a resistor and a diode. Where the diode’s I-V curve meets the circuit’s load line is the operating point. Try each model, and swap in an LED.',
      kindLabel: 'Diode',
      kinds: {
        si: 'Silicon',
        ge: 'Germanium',
        red: 'Red LED',
        green: 'Green LED',
        blue: 'Blue LED',
      },
      modelLabel: 'Model',
      models: { ideal: 'Ideal', drop: 'Constant drop', exp: 'Exponential' },
      insightReverse:
        'Reverse biased: the diode blocks. The whole source voltage appears across it and only the tiny saturation current flows.',
      insightBelow: (vf: string) =>
        `Forward biased, but the source is below the diode’s turn-on voltage (about ${vf}), so almost no current flows yet.`,
      insightLed: (nm: number, ev: string, vd: string) =>
        `The LED is on: each electron crossing the junction gives up its energy as a ${nm} nm photon of about ${ev} eV, which is why it needs about ${vd}.`,
      insightOn: (vd: string) =>
        `Conducting: the diode settles at ${vd}, and the resistor takes the rest of the source voltage. The resistor, not the diode, sets the current.`,
      statId: 'Current I',
      statVd: 'Diode voltage VD',
      statVr: 'Resistor voltage VR',
      statPd: 'Diode power',
      compareTitle: 'The same circuit solved with each model',
      sliderVs: 'Source voltage VS',
      sliderR: 'Resistance R',
      circuitAria: (vs: string, r: string, i: string) =>
        `Circuit: ${vs} V source, ${r} resistor and diode in series; current ${i}.`,
      loadLine: 'load line',
      ivTitle: 'I-V curve (orange) and load line (blue): the operating point Q is where they cross',
      ivAria: (vd: string, id: string) =>
        `Diode I-V curve with the circuit's load line; they cross at ${vd} V and ${id}.`,
    },
    bjt: {
      intro:
        'A small base current, set by VBB and RB, controls a collector current β times larger. The operating point moves along the collector circuit’s load line through three regions.',
      regions: { cutoff: 'Cutoff', active: 'Active', saturation: 'Saturation' },
      insight: {
        cutoff:
          'Almost no base current, so almost no collector current. The transistor is an open switch: VCE ≈ VCC.',
        active:
          'The collector current is β times the base current and set by the base, not the load. This is where amplifiers work.',
        saturation:
          'The base asks for more current than RC lets through. IC is capped near (VCC − 0.2 V)/RC, VCE ≈ 0.2 V, and IC/IB falls below β. The transistor is a closed switch.',
      },
      statIb: 'Base current IB',
      statIc: 'Collector current IC',
      statRatio: 'IC / IB',
      statRegion: 'Region',
      statVbe: 'VBE',
      statVce: 'VCE',
      statIcSat: 'IC at saturation',
      statPc: 'Power in transistor',
      sliderVbb: 'Base supply VBB',
      sliderRb: 'Base resistor RB',
      sliderVcc: 'Collector supply VCC',
      sliderRc: 'Collector resistor RC',
      sliderBeta: 'Current gain β',
      circuitAria: (ib: string, ic: string, vce: string, region: string) =>
        `NPN transistor circuit: base current ${ib}, collector current ${ic}, VCE ${vce} V, ${region} region.`,
      curvesTitle:
        'Output characteristics IC vs VCE, one curve per base current, with the load line',
      curvesAria: (vce: string, ic: string) =>
        `Transistor output curves with the load line; operating point at ${vce} V and ${ic}.`,
      loadLine: 'load line',
      saturationRegion: 'saturation',
      cutoffRegion: 'cutoff (IB = 0)',
    },
    amp: {
      intro:
        'A voltage divider biases the transistor mid-way along its load line; a small input then swings the collector current, and RC turns that into a large, inverted output voltage.',
      bypassLabel: 'Emitter bypass capacitor CE',
      bypassOn: 'Fitted (high gain)',
      bypassOff: 'Removed (stable gain)',
      statusSaturated:
        'The bias point is in saturation: the divider drives the base too hard. Raise R1 or lower R2 to bring Q back into the active region.',
      statusBoth:
        'The input is so large that the output clips at both cutoff (top) and saturation (bottom).',
      statusCutoff:
        'Clipping at cutoff: the collector current reaches zero on the negative input peaks, flattening the top of the output.',
      statusSat:
        'Clipping at saturation: VCE reaches about 0.2 V on the positive input peaks, flattening the bottom of the output.',
      statusClean: 'Clean amplification: the output is an inverted, magnified copy of the input.',
      statusDistort:
        'Not clipping yet, but distorted: the collector current is exponential in VBE, so the negative half grows more than the positive one. Smaller inputs, or removing the bypass capacitor, make it linear again.',
      statGain: 'Small-signal gain Av',
      statMeasured: 'Measured gain (p-p)',
      statIc: 'Bias current IC',
      statVce: 'Bias VCE',
      statRe: 're = VT / IE',
      statRin: 'Input resistance Rin',
      statSwing: 'Max output swing',
      statVb: 'VB / VE / VC',
      sliderVin: 'Input amplitude',
      sliderVcc: 'Supply VCC',
      sliders: {
        r1: 'R1 (bias, top)',
        r2: 'R2 (bias, bottom)',
        rca: 'Collector resistor RC',
        rl: 'Load RL',
        re: 'Emitter resistor RE',
      },
      sliderBeta: 'Current gain β',
      schematicAria: (vb: string, vc: string, ve: string) =>
        `Common-emitter amplifier with voltage-divider bias: VB ${vb} V, VC ${vc} V, VE ${ve} V.`,
      waveIn: 'vin (mV)',
      waveOut: 'vout (V), dashed: ideal linear output',
      waveTitle: 'Two cycles of input and output',
      waveAria: (vin: string, gain: string) =>
        `Input sine of ${vin} millivolts and the amplified output; small-signal gain ${gain}.`,
      dcLine: 'DC load line',
      acLine: 'AC load line',
      loadTitle: 'Q-point on the output curves: DC and AC load lines; thick line = signal swing',
      loadAria: (vce: string, ic: string) =>
        `Output characteristics with DC and AC load lines; Q-point at ${vce} V and ${ic}.`,
    },
  },

  circuits: {
    modes: {
      ohm: "Ohm's law",
      network: 'Series & parallel',
      divider: 'Voltage divider',
      thevenin: 'Thévenin & Norton',
      mesh: 'Mesh & node analysis',
    },
    topologies: {
      series: 'Series',
      parallel: 'Parallel',
    },
    sourceVoltage: 'Source voltage V',
    resistanceR: 'Resistance R',
    resistanceR1: 'Resistance R1',
    resistanceR2: 'Resistance R2',
    governingEquation: 'Governing equation',
    circuit: 'Circuit',
    topology: 'Topology',
    currentI: 'Current I',
    powerP: 'Power P = VI',
    voltageV: 'Voltage V',
    equivalent: 'Equivalent resistance',
    totalCurrent: 'Total current',
    vAcrossR1: 'Voltage across R1',
    vAcrossR2: 'Voltage across R2',
    iThroughR1: 'Current through R1',
    iThroughR2: 'Current through R2',
    vout: 'Vout (across R2)',
    current: 'Current',
    dividerRatio: 'Divider ratio R2/(R1+R2)',
    readoutOhmAria: (v: string, mA: string) =>
      `I-V load line for the resistor, with the operating point at ${v}, ${mA} milliamps.`,
    readoutNetworkAria: (p1: string, p2: string) =>
      `Power dissipated: R1 draws ${p1}, R2 draws ${p2}.`,
    readoutDividerAria: (vR1: string, vOut: string) =>
      `Voltage ladder: ${vR1} dropped across R1, ${vOut} across R2 as Vout.`,
    schematicOhmAria: (v: string, r: string) => `Schematic: a ${v} source driving a ${r} resistor.`,
    schematicNetworkAria: (r1: string, r2: string, topology: 'series' | 'parallel', v: string) =>
      `Schematic: two resistors, ${r1} and ${r2}, in ${topology} across a ${v} source.`,
    schematicDividerAria: (r1: string, r2: string, v: string) =>
      `Schematic: a voltage divider — ${r1} and ${r2} in series across ${v}, tapped between them.`,
    thevenin: {
      intro:
        'Seen from its load, any network of sources and resistors behaves like one voltage source Vth in series with one resistor Rth (Thévenin), or one current source IN in parallel with Rth (Norton). Switch views: the load RL gets exactly the same current in all three.',
      viewLabel: 'Show the source network as',
      views: {
        original: 'Original circuit',
        thevenin: 'Thévenin equivalent',
        norton: 'Norton equivalent',
      },
      boxTitle: {
        original: 'source network (as built)',
        thevenin: 'Thévenin: Vth in series with Rth',
        norton: 'Norton: IN in parallel with Rth',
      },
      step1: 'Open a–b (remove RL): no current flows in R3, so Vth is the R1–R2 divider',
      step2: 'Switch the source off (replace V with a wire) and look into a–b',
      step3: 'Short a–b: the Norton current',
      step4: 'Reconnect the load',
      sameLoad: (il: string) =>
        `The load cannot tell the difference: IL = ${il} in the original circuit, the Thévenin equivalent and the Norton equivalent. That's why the equivalent is useful: analyse a complicated network once, then try any load with one line of arithmetic.`,
      statVth: 'Thévenin voltage Vth',
      statRth: 'Thévenin resistance Rth',
      statIn: 'Norton current IN',
      statIl: 'Load current IL',
      statVl: 'Load voltage VL',
      statPl: 'Load power PL',
      statPmax: 'Max possible Pmax = Vth²/4Rth',
      statEff: 'Efficiency RL/(Rth+RL)',
      sliderV: 'Source voltage V',
      sliders: {
        r1: 'Resistance R1',
        r2: 'Resistance R2',
        r3: 'Resistance R3',
        rl: 'Load resistance RL',
      },
      matchLoad: (rth: string) => `Set RL = Rth (${rth}) for maximum power`,
      ivTitle: 'Terminal line V = Vth − I·Rth [V vs mA], with the load line',
      loadLine: 'load line V = I·RL',
      powerTitle: 'Power in the load [mW] vs RL [Ω]',
      matched: 'RL = Rth',
      schematicAria: (view: string, vth: string, rth: string, il: string) =>
        `Schematic, ${view}: the source network across terminals a and b feeds load RL. Vth ${vth}, Rth ${rth}, load current ${il}.`,
      ivAria: (vth: string, iN: string, il: string) =>
        `Terminal I-V line from ${vth} at open circuit to ${iN} at short circuit; the load line crosses it at ${il}.`,
      powerAria: (rth: string, pmax: string, pl: string) =>
        `Load power against load resistance, peaking at ${pmax} when RL equals Rth, ${rth}. Now ${pl}.`,
    },
    mesh: {
      intro:
        'Two sources, three resistors: too many for series and parallel rules. Mesh analysis writes Kirchhoff’s voltage law around each window, with a loop current I1 and I2 as the unknowns. Nodal analysis writes Kirchhoff’s current law at node A, with its voltage VA as the only unknown. Switch methods: the branch currents come out the same.',
      methodLabel: 'Method',
      methods: { mesh: 'Mesh (KVL, loop currents)', node: 'Node (KCL, node voltages)' },
      meshHow: 'KVL around each window, clockwise, then solve the 2 × 2 system:',
      nodeHow: 'KCL at node A (sum of currents leaving = 0), with ground as 0 V:',
      loop1: 'Loop 1',
      loop2: 'Loop 2',
      kcl: 'KCL at A',
      branchR2: 'R2 carries both loop currents',
      meshSign:
        'Both loop currents are assumed clockwise. A negative answer just means that loop current actually flows anticlockwise, and the arrow on the schematic flips to show it.',
      nodeSign:
        'Each branch current is written as leaving node A. A negative value means it actually flows into A; the arrows on the schematic show the real directions.',
      compare: (va: string, ir2: string) =>
        `Same circuit, same answers: VA = ${va} and I_R2 = ${ir2} either way. Mesh needed two equations; nodal needed one. For each new circuit, count windows and non-ground nodes, and pick the method with fewer unknowns.`,
      statVa: 'Node voltage VA',
      statI1: 'Mesh current I1 (clockwise)',
      statI2: 'Mesh current I2 (clockwise)',
      delivers: 'delivers',
      absorbs: 'absorbs (charging)',
      sliderV1: 'Source voltage V1',
      sliderV2: 'Source voltage V2',
      sliders: { r1: 'Resistance R1', r2: 'Resistance R2', r3: 'Resistance R3' },
      clockwise: 'loop currents drawn clockwise when positive',
      reference: '0 V (reference)',
      schematicAria: (va: string, i1: string, i2: string) =>
        `Schematic: V1 through R1 to node A, R2 from A to ground, R3 from A to V2. Node voltage ${va}; mesh currents I1 ${i1}, I2 ${i2}.`,
    },
  },

  sensors: {
    sensorLabel: 'Sensor',
    sensors: { ldr: 'LDR (light)', ntc: 'NTC thermistor (temperature)' },
    sensorShort: { ldr: 'LDR', ntc: 'NTC' },
    intro: {
      ldr: 'A light-dependent resistor is a thin film of cadmium sulfide. In the dark, almost every electron is bound to an atom, so it barely conducts. Each photon it absorbs frees one electron, so the more light, the lower the resistance.',
      ntc: 'An NTC thermistor is a bead of metal-oxide semiconductor. Heat shakes its lattice, and a few electrons gain enough energy to break free. Warm it up and many more break free, so the resistance falls steeply.',
    },
    lightLevel: 'Light level (photons per second)',
    temperature: 'Temperature',
    colorLabel: 'Light colour (energy per photon)',
    colors: {
      blue: 'Blue 450 nm',
      green: 'Green 555 nm',
      red: 'Red 650 nm',
      ir: 'Infrared 940 nm',
    },
    scenario: {
      ldr: 'Night → noon → night',
      ntc: 'Heat up, then cool down',
    },
    flowLabel: 'Show moving charge as',
    flows: { electron: 'Electron flow', conventional: 'Conventional current' },
    chainTitle: 'The measurement chain',
    chain: {
      physical: 'Physical quantity',
      material: 'Free electrons',
      resistance: 'Resistance',
      circuit: 'Voltage',
      digital: 'ADC code',
      measured: 'Measured',
      photons: (rate: string) => `${rate} photons/s`,
      thermal: (kt: string) => `thermal energy kT = ${kt}`,
      carriers: 'vs. the reference point',
      nothingFreed: 'photons pass through',
      resistanceSub: 'more electrons → lower R',
      lsb: (step: string) => `1 step = ${step}`,
      resolution: (step: string) => `1 step ≈ ${step} here`,
    },
    materialTitle: 'Inside the sensor: where the physics happens',
    materialAria: {
      ldr: (q: string, ratio: string) =>
        `Magnified LDR film at ${q}: photons fall onto the film, free electrons drift toward the positive contact. Free electrons ${ratio} relative to 100 lux.`,
      ntc: (q: string, ratio: string) =>
        `Magnified thermistor at ${q}: lattice atoms vibrate, and electrons break free and drift toward the positive contact. Free electrons ${ratio} relative to 25 °C.`,
    },
    canvas: {
      carriers: (ratio: string) => `free electrons ${ratio}`,
      drift: 'e⁻ drift toward +',
      conventional: 'conventional current I',
      photon: (nm: number, ev: string, absorbed: boolean) =>
        `${nm} nm photon: ${ev} eV ${absorbed ? '≥' : '<'} Eg`,
      electronFlow: 'electrons: − → R fixed → sensor → +',
      conventionalFlow: 'conventional I: + → sensor → R fixed → −',
      current: (i: string, rate: string) => `I = ${i} = ${rate} e⁻/s`,
    },
    energyTitle: 'Energy picture',
    energy: {
      cb: 'Conduction band: free',
      vb: 'Valence band: bound',
      hole: 'hole',
      bound: 'Bound electrons',
      absorbed: 'hν ≥ Eg: the photon frees an electron',
      notAbsorbed: 'hν < Eg: not enough energy, nothing freed',
      ratio: (r: string) => `Ea is ${r}× the typical thermal kick kT,`,
      tail: 'so only a tiny tail of electrons escape.',
      ldrAria: (ev: string, absorbed: boolean) =>
        `Band diagram: a ${ev} eV photon ${absorbed ? 'lifts an electron across' : 'falls short of'} the 1.8 eV band gap.`,
      ntcAria: (kt: string, ea: string) =>
        `Energy diagram: bound electrons sit ${ea} eV below the conduction band; thermal energy kT is ${kt} meV.`,
    },
    colorInsight: {
      blue: 'A blue photon carries 2.76 eV, more than the 1.8 eV needed, but it still frees only one electron; the extra energy becomes heat. Brightness (photons per second) sets the resistance, not colour.',
      green:
        'A green photon carries 2.23 eV, enough to lift an electron across the 1.8 eV gap. Every absorbed photon frees one electron, so the resistance follows the number of photons per second.',
      red: 'A red photon carries 1.91 eV, just above the 1.8 eV gap, so it still frees an electron. Redder than about 690 nm, and the LDR stops responding.',
      ir: 'An infrared photon carries only 1.32 eV, less than the 1.8 eV gap, so it passes straight through. However bright the infrared, the LDR stays dark: a sensor measures only what its physics responds to.',
    },
    ntcInsight: (kt: string, ea: string, alpha: string) =>
      `Thermal energy kT is ${kt} meV here, far below the ${ea} eV an electron needs. Only electrons in the far tail of the thermal distribution escape, and that tail grows exponentially: the resistance falls about ${alpha} % per °C at this temperature.`,
    materialNote:
      'Blue dots are free electrons; each red + marks an atom that has just lost one. Counts are compressed and time is slowed so you can watch it. A real sensor has about 10¹⁵ electrons passing through it each second.',
    circuitTitle: 'Into the circuit: resistance becomes a voltage, then a number',
    circuitNote:
      'On its own, a sensor only changes resistance. To read it, drive a current through it: in a voltage divider with a fixed 10 kΩ resistor, the sensor’s share of the 5 V changes with its resistance. The ADC then turns Vout into one of 1024 codes.',
    fixedName: 'R fixed',
    adcTitle: 'ADC 10-bit',
    circuitAria: (name: string, r: string, v: string, code: number) =>
      `Voltage divider: 5 V source, ${name} at ${r} on top, 10 kΩ below. Vout ${v}, ADC code ${code}. Dots show charge moving around the loop.`,
    trace: {
      physical: { ldr: 'Physical signal: light [lx]', ntc: 'Physical signal: temperature [°C]' },
      electrical: 'Electrical signal: Vout [V]',
      time: 'last 12 s →',
      aria: (q: string, v: string) =>
        `Signal traces over the last 12 seconds. Now: physical ${q}, electrical Vout ${v}.`,
    },
    traceNote:
      'Drag the slider or press Play. The top trace is what the sensor feels; the bottom trace is the voltage it produces. The shapes differ: the sensor is not linear.',
    calibrationTitle: 'Calibration curves: reading the number back',
    curves: {
      resistance: {
        ldr: 'Sensor: resistance vs. light (both log scales)',
        ntc: 'Sensor: resistance vs. temperature (log scale)',
      },
      vout: { ldr: 'Circuit: Vout vs. light', ntc: 'Circuit: Vout vs. temperature' },
      resistanceAria: (q: string, r: string) =>
        `Resistance against the physical quantity; now ${q} gives ${r}.`,
      voutAria: (q: string, v: string) =>
        `Vout against the physical quantity; now ${q} gives ${v}.`,
    },
    calibrationNote:
      'The microcontroller runs these curves backwards: ADC code → voltage → resistance → lux or °C. That is the "Measured" value in the chain. Where Vout changes steeply, one ADC step is a small change in the quantity (fine resolution); where the curve flattens, resolution is coarse.',
    live: (q: string, r: string, v: string, code: number) =>
      `${q}: resistance ${r}, Vout ${v}, ADC code ${code}.`,
  },

  simulator: {
    circuit: 'Circuit',
    tabs: {
      wheatstone: 'Wheatstone bridge',
    },
    wheatstone: {
      balanceCondition: 'Balance condition: R1·R4 = R2·R3',
      balanceRatio: 'Balance condition, as ratios: R1/R2 = R3/R4',
      ig: 'Galvanometer current',
      vb: 'Node B voltage',
      vc: 'Node C voltage',
      vbc: 'Bridge voltage VB − VC',
      r4Balance: 'R4 for balance (R2·R3/R1)',
      balancedQ: 'Balanced?',
      sourceVoltage: 'Source voltage V',
      r4: 'R4 (the unknown, in a real bridge)',
      rg: 'Galvanometer resistance Rg',
      balanceButton: 'Balance the bridge (solve R4)',
      balanceHint: (r4: string, min: string, max: string) =>
        `Balance needs R4 = ${r4}, outside the R4 slider's ${min}–${max} range. Change the ratio arms R1–R3 first.`,
      liveText: (balanced: boolean, ig: string) =>
        `Bridge is ${balanced ? 'balanced' : 'unbalanced'}. Galvanometer current ${ig}.`,
      needleRest: 'rests at centre zero',
      needleDeflects: (right: boolean) => `deflects ${right ? 'right' : 'left'}`,
      needlePinned: (right: boolean) => `is pinned hard ${right ? 'right' : 'left'}`,
      schematicAria: (vo: string, ig: string, balanced: boolean, needle: string) =>
        `Wheatstone bridge schematic. Output voltage Vo = VB − VC = ${vo}. Galvanometer current ${ig}, bridge is ${
          balanced ? 'balanced' : 'unbalanced'
        }. Current flow is animated through every branch, direction and speed reflecting each branch's current. The galvanometer needle ${needle}.`,

      modeLabel: 'Bridge mode',
      modes: {
        free: 'Free (every arm adjustable)',
        sensing: 'Sensing (one sensor arm)',
      },
      sensorLabel: 'Sensor',
      armLabel: 'Sensor position',
      sensors: {
        ldr: {
          name: 'Light (LDR)',
          quantity: 'Light level',
          how: 'A light-dependent resistor is a track of cadmium sulphide, a semiconductor. Each photon with enough energy frees an electron to conduct, so more light means more charge carriers and lower resistance: roughly R ∝ E^−0.7, about 5× lower for every tenfold increase in light.',
        },
        ntc: {
          name: 'Temperature (NTC thermistor)',
          quantity: 'Temperature',
          how: 'An NTC thermistor is a bead of semiconducting metal oxide. Heat frees more charge carriers, so its resistance falls steeply and non-linearly as it warms: about −4 % per °C near room temperature (beta model, B = 3950 K).',
        },
        rtd: {
          name: 'Temperature (Pt100 RTD)',
          quantity: 'Temperature',
          how: 'A Pt100 is a fine platinum wire, 100 Ω at 0 °C. Heat makes the metal lattice vibrate harder, scattering the electrons flowing through it, so resistance rises almost linearly: about +0.39 Ω per °C. A small change, but very stable and repeatable.',
        },
        strain: {
          name: 'Strain gauge',
          quantity: 'Strain',
          how: 'A strain gauge is a zig-zag metal foil bonded to a part. Stretching the part makes the foil longer and thinner, so its resistance rises by GF·ε (gauge factor ≈ 2); compressing it does the opposite. At 1000 µε the change is only 0.2 %, which is exactly why strain gauges are read with a bridge.',
        },
        pot: {
          name: 'Variable resistor',
          quantity: 'Resistance',
          how: "A plain variable resistor, with no physics in between: set the sensor arm's resistance directly and watch how the bridge responds.",
        },
      },
      sensorR: 'Sensor resistance',
      bridgeOut: 'Bridge output VB − VC',
      meterRange: 'Meter full scale (auto)',
      referenceNote: (reference: string, r: string) =>
        `Every arm, fixed or sensing, equals the sensor's resistance at ${reference} (${r}), so the bridge reads zero there. Any change in the physical quantity unbalances it.`,
      armNote: 'A sensor in R1 or R4 swings the output one way; in R2 or R3, the other.',
      configLabel: 'Bridge configuration',
      configs: {
        quarter: 'Quarter (1 active arm)',
        half: 'Half (2 active arms)',
        full: 'Full (4 active arms)',
      },
      configShort: {
        quarter: 'quarter',
        half: 'half',
        full: 'full',
      },
      configHow: {
        quarter:
          'Quarter bridge: one active sensor, three fixed completion resistors. Output ≈ V/4 · ΔR/R, and not quite linear, because only one divider moves and its own resistance change shifts its current.',
        half: 'Half bridge: two sensors in the same divider, changing in opposite directions (+Δ and −Δ), like a gauge on top of a bending beam in tension and one underneath in compression. Output ≈ V/2 · ΔR/R: twice the quarter bridge, and linear for a linear sensor. A change both sensors share (a temperature drift, say) cancels out.',
        full: 'Full bridge: all four arms are sensors. Opposite arms change together (+Δ), adjacent arms oppositely (−Δ). Output ≈ V · ΔR/R: four times the quarter bridge, linear for a linear sensor, and compensated for anything common to all four. This is how load cells and pressure sensors are built.',
      },
      activeArms: 'Active arms',
      armReading: (arm: string, sign: string, reading: string, r: string) =>
        `${arm} (${sign}): ${reading} → ${r}`,
      sensitivity: 'Sensitivity vs quarter bridge',
      openCircuit: 'Open-circuit output (no meter)',
      estimate: (k: string) => `Textbook estimate ${k}·V·ΔR/R`,
      loadNote:
        'The galvanometer (Rg) draws current and loads the bridge, so the real VB − VC is smaller than the open-circuit output the textbook formulas describe. Raise Rg and watch the two converge. The gap between the open-circuit output and the textbook estimate is the non-linearity.',
      compareLegend: 'all three configurations, the selected one bold',
      meterNote:
        "The meter's range is set by the full bridge, so the needle swings further as you add active arms.",
      resetReference: (reference: string) => `Back to reference (${reference})`,
      responseR: 'Sensor resistance',
      responseV: 'Bridge output VB − VC',
      logScale: 'log scale',
      referenceLegend: 'reference',
      responseAria: (sensor: string, reading: string, r: string, vout: string) =>
        `Response curves for the ${sensor}: sensor resistance and bridge output across the whole range. Current reading ${reading}: ${r}, bridge output ${vout}.`,
      illustrationAria: (sensor: string, reading: string, r: string) =>
        `Illustration of the ${sensor} at ${reading}, resistance ${r}.`,
      exaggerated: 'deformation exaggerated for visibility',
      tension: 'tension',
      compression: 'compression',
    },
  },
  machines: {
    chapters: 'Chapters',
    chapterNames: {
      transformer: 'Transformer',
      induction: 'Induction motor',
      dc: 'DC machine',
      stepper: 'Stepping motor',
      synchronous: 'Synchronous machine',
    },
    path: {
      label: 'Learning path',
      steps: { see: 'See it', why: 'Why it works', model: 'Model it', use: 'Use it' },
      next: (step: string) => `Next: ${step}`,
    },
    tryThis: {
      title: 'Try this',
      intro: 'Each step sets the machine up for you. Press it, watch the machine, then read why.',
      button: 'Try it',
      again: 'Set it again',
      look: 'Where to look:',
      why: 'What happened and why:',
      close: 'Close this step',
    },
    showCalc: 'Show calculations',
    hideCalc: 'Hide calculations',
    slowMotion: (factor: string) => `shown ${factor}× slower than real time`,
    dcHold: 'steady DC: nothing changes',
    stillFrame: 'still frame (reduced motion)',
    stepBack: '◀ ⅙ cycle',
    stepForward: '⅙ cycle ▶',
    transformer: {
      machineTitle: 'Single-phase transformer · 10 kVA · 2200/220 V',
      parts: {
        core: {
          name: 'Laminated core',
          body: 'A ring of thin silicon-steel sheets. It carries the magnetic flux from one coil to the other.',
        },
        primary: {
          name: 'Primary winding',
          body: 'The coil connected to the supply. Its alternating current magnetises the core.',
        },
        secondary: {
          name: 'Secondary winding',
          body: 'The coil the load is connected to. The changing flux induces its voltage.',
        },
        flux: {
          name: 'Magnetic flux Φ',
          body: 'The magnetic field inside the steel. It loops through both coils, so it links them without any wire between them.',
        },
        supply: {
          name: 'Supply',
          body: '2200 V at 50 Hz on the high-voltage (HV) side.',
        },
        load: {
          name: 'Load',
          body: 'The equipment fed from the low-voltage (LV) side at 220 V, the Thai household phase voltage.',
        },
      },
      scene: {
        core: 'Laminated silicon-steel core',
        primary: 'Primary (HV)',
        secondary: 'Secondary (LV)',
        turns: (n: number) => `N = ${n} turns`,
        supply: (v: string, f: string) => `${v}\n${f} Hz`,
        supplyDc: (v: string) => `${v}\nDC`,
        load: 'Load',
        loadDetail: (load: string, pf: string, kind: string) =>
          `${load} %\npf ${pf}${kind ? ` ${kind}` : ''}`,
        open: (v: string) => `open\n${v} here`,
        short: 'shorted',
        saturated: (b: string) => `saturating: B = ${b} T`,
        dcWarning: (i: string) => `DC: no changing flux, V2 = 0, and ${i} flows`,
        flux: 'magnetic flux Φ',
      },
      controls: {
        bench: {
          label: 'Connection',
          load: 'Loaded',
          oc: 'Open-circuit test',
          sc: 'Short-circuit test',
        },
        source: { label: 'Supply', ac: 'AC', dc: 'DC' },
        n1: 'Primary turns N1',
        n2: 'Secondary turns N2',
        load: 'Load current (% of rated)',
        pf: 'Load power factor',
        kind: { label: 'Power factor type', lag: 'Lagging (motors)', lead: 'Leading (capacitors)' },
        kindShort: { lag: 'lag', lead: 'lead' },
        f: 'Supply frequency f',
        core: { label: 'Core', laminated: 'Laminated sheets', solid: 'Solid iron' },
        drag: 'Drag a winding up or down to change its turns.',
      },
      numbers: {
        v2: 'Secondary voltage V2',
        b: 'Peak flux density B',
        eta: 'Efficiency η',
        reg: 'Regulation',
        meterV: 'Voltmeter',
        meterA: 'Ammeter',
        meterW: 'Wattmeter',
        ignoredCu: 'Copper loss (ignored)',
        ignoredCore: 'Core loss (ignored)',
        dcCurrent: 'Supply current',
        flux: 'Core flux',
        steady: 'steady',
      },
      warnSaturated:
        'The core is saturating: the flux density is past the knee of the steel’s B–H curve, so a real transformer would draw a large, distorted magnetising current and overheat.',
      warnDc:
        'Only the winding’s resistance limits a steady current, so a real winding would burn out within seconds. Never connect a transformer to DC.',
      live: {
        ac: (v2: string, b: string, eta: string) =>
          `Secondary voltage ${v2}, peak flux density ${b} tesla, efficiency ${eta} percent.`,
        dc: (i: string) => `DC supply: no output voltage, supply current ${i}.`,
      },
      aria: {
        scene: (n1: number, n2: number, bench: string, source: string, v2: string) =>
          `Cutaway of a core-type transformer: laminated steel core, primary winding of ${n1} turns, secondary winding of ${n2} turns. Connection: ${bench}, ${source} supply. Secondary voltage ${v2}. Flux arrows in the core grow, shrink and reverse with the supply.`,
        wave: 'Two cycles of the supply voltage, the core flux a quarter cycle behind it, and the secondary EMF in step with the supply.',
        waveDc:
          'DC switched on: the voltage steps up, the flux builds once and stays steady, and the secondary EMF is only a brief pulse.',
        coreLoss: (core: string) =>
          `A slice through one limb (${core}) with the eddy currents the changing flux drives in it, and the B–H loop of silicon steel compared with plain steel.`,
        circuit:
          'Approximate equivalent circuit referred to the HV side: supply V1, core-loss resistance Rc and magnetising reactance Xm in parallel, then R1, X1, R2 prime and X2 prime in series to the load.',
        eta: (eta: string, load: string) =>
          `Efficiency against load. Operating point: ${load} percent load, efficiency ${eta} percent. Use the arrow keys to change the load.`,
        reg: (reg: string) =>
          `Regulation against power factor, lagging to leading. Operating point: ${reg}. Use the arrow keys to change the power factor.`,
      },
      see: {
        title: 'See it: two coils on one ring of steel',
        intro:
          'A transformer is two coils of copper wire wound on one ring of steel. There are no moving parts and no wire joining the two coils: energy crosses from one to the other through the magnetism in the steel. Hover over or tap a part to find it in the machine.',
        watch:
          'The violet arrows are the magnetic flux in the core. Watch them grow, shrink and reverse with every cycle of the supply. The green dots in the wires swing back and forth with the current: a wider swing means more current.',
      },
      why: {
        title: 'Why it works: a changing flux',
        plain: [
          'Alternating current in the primary magnetises the core, first one way, then the other. The flux it makes runs round the whole steel ring, so it passes through the secondary coil too.',
          'A changing flux through a coil induces a voltage in every turn of it (Faraday’s law). Every turn on the ring sees the same flux, so every turn gets the same voltage, on either coil. A coil with more turns therefore gets more volts: the voltages are in the ratio of the turns.',
          'Only a changing flux induces a voltage. Connect the primary to DC and the flux settles to a steady value: the secondary gets one pulse at switch-on, then nothing.',
        ],
        defs: {
          E: ['E', 'induced voltage in a coil, in volts rms (V)'],
          f: ['f', 'supply frequency, in hertz (Hz): 50 Hz in Thailand'],
          N: ['N', 'number of turns on that coil'],
          phi: ['Φmax', 'peak flux in the core, in webers (Wb)'],
        },
        why444:
          'The 4.44 is 2π/√2: 2π because the flux changes fastest where a sine wave crosses zero, √2 to turn the peak into an rms value.',
        ratio:
          'An ideal transformer wastes no power, so the power in equals the power out: V1·I1 = V2·I2. Step the voltage down ten times and the current steps up ten times.',
        now: (n1: number, n2: number, ratio: string, v2: string) =>
          `Now: N1 = ${n1}, N2 = ${n2}, so a = N1/N2 = ${ratio} and E2 = ${v2}.`,
        waveTitle: 'Voltage, flux and induced EMF',
        lossTitle: 'Why the core is laminated, and why it gets warm',
        loss: [
          'The changing flux also induces voltages in the steel itself. In a solid core these drive large circulating currents, called eddy currents, that heat the iron and waste power. Building the core from thin sheets, each coated with insulation, chops those currents into thin loops that carry little current. Eddy-current loss grows with the sheet thickness squared: halve the thickness and it drops to a quarter.',
          'Silicon steel is chosen because it is easy to magnetise and demagnetise. Every cycle, the steel’s tiny magnetic regions are swung round and back, and that costs a little energy: the hysteresis loss. It equals the area inside the steel’s B–H loop, and silicon steel’s loop is narrow. Eddy-current and hysteresis loss together make the core loss, which is there whenever the transformer is switched on, loaded or not.',
        ],
      },
      wave: {
        v: 'v1 supply',
        phi: 'Φ flux',
        e: 'e2 induced, in step with v1',
        eDc: 'e2 induced',
        time: 'time →',
        dcNote: 'flux steady → e2 = 0',
      },
      coreLoss: {
        section: 'Slice through one limb',
        laminated: 'small loops: little loss',
        solid: 'one big loop: large loss',
        loop: 'B–H loop',
        silicon: 'silicon steel',
        plain: 'plain steel',
        area: 'area = energy lost per cycle',
      },
      model: {
        title: 'Model it: a circuit that behaves the same',
        intro:
          'Engineers replace the real transformer with a circuit that behaves the same way. Each element stands for something physical: hover over one to see which part of the machine it is.',
        caption: 'all values referred to the HV side',
        elements: {
          Rc: {
            part: 'core',
            name: 'Rc, core-loss resistance:',
            body: 'stands for the power the core turns into heat (eddy currents and hysteresis).',
          },
          Xm: {
            part: 'core',
            name: 'Xm, magnetising reactance:',
            body: 'draws the small current that magnetises the core.',
          },
          P: {
            part: 'primary',
            name: 'R1 and X1, the primary winding:',
            body: 'R1 is the copper’s resistance, where current turns into heat (copper loss, I²R); X1 is its leakage reactance, the little flux that circles this coil without reaching the other.',
          },
          S: {
            part: 'secondary',
            name: 'R2′ and X2′, the secondary winding:',
            body: 'the same two effects in the secondary, seen from the HV side, so multiplied by a².',
          },
        },
        referTitle: 'Moving everything to one side with a²',
        refer: (ratio: string, a2: string, r2: string, r2Ref: string) =>
          `To draw both windings in one circuit, the secondary is “referred” to the primary: impedances are multiplied by a², voltages by a and currents divided by a. Here a = ${ratio}, so a² = ${a2}: the secondary’s ${r2} Ω looks like ${r2Ref} Ω from the HV side.`,
        testsTitle: 'Finding the values: two tests',
        testsIntro:
          'The element values come from two quick measurements, each designed so that one kind of loss is too small to matter. Switch the bench to each test and watch the meters in the machine.',
        oc: 'Rated voltage on the LV side, HV side open. Rated voltage means rated flux, so the core loses its full core loss. But only the tiny no-load current flows, so copper loss is negligible: the wattmeter reads core loss.',
        sc: 'LV side shorted, voltage raised on the HV side until rated current flows. Rated current means full copper loss. But only about 5 % of rated voltage is needed, so the flux and core loss are tiny: the wattmeter reads copper loss.',
      },
      use: {
        title: 'Use it: regulation and efficiency',
        regPlain:
          'Under load, the current through the winding resistance and leakage reactance loses some voltage, so V2 sags. Voltage regulation says by how much: how far V2 rises when the load is removed, as a percentage of its full-load value.',
        regPf:
          'Lagging loads, like motors, cause the biggest drop. Unity-power-factor loads cause less. Leading loads, like capacitors, can make V2 rise under load, so the regulation becomes negative.',
        etaPlain:
          'Efficiency is output power over input power. Core loss is fixed whenever the transformer is on; copper loss grows with the square of the load current. So efficiency is low at light load, peaks where the two losses are equal, then falls again.',
        etaMax:
          'Pcu = x²·Pcu,rated at a fraction x of full load; the peak is at x = √(Pcore / Pcu,rated).',
        more: 'Three-phase connections (Y and Δ), the autotransformer, polarity and running two transformers in parallel are explained in the article below.',
      },
      curves: {
        etaTitle: 'Efficiency against load',
        etaAxis: 'load, % of rated',
        etaMax: (load: string) => `max at ${load} %: Pcu = Pcore`,
        regTitle: 'Regulation against power factor',
        lag: 'lagging',
        lead: 'leading',
        unity: 'unity',
        drag: 'Drag the white point on either curve, or focus a curve and use the arrow keys.',
      },
      try: {
        dc: {
          title: 'Connect the primary to DC',
          look: 'the flux arrows in the core, and the secondary voltage.',
          why: 'The arrows stop pulsing: a steady current makes a steady flux, and only a changing flux induces a voltage, so V2 falls to zero. Worse, nothing but the winding’s small resistance now limits the current: about 505 A, more than 100 times rated, so a real winding would burn out.',
        },
        turns: {
          title: 'Halve the primary turns',
          look: 'the flux arrows, the flux density B and the secondary voltage.',
          why: 'The supply still forces E1 = 4.44·f·N1·Φmax to equal 2200 V. With half the turns, each turn must carry twice the flux, so B doubles to 3.0 T, far past the 1.8 T where silicon steel saturates. Twice the flux through the same 50 secondary turns doubles V2 to 440 V. This is why a transformer must not be fed above its rated voltage or below its rated frequency.',
        },
        oc: {
          title: 'Run the open-circuit test',
          look: 'the three meters on the low-voltage side.',
          why: 'Rated voltage, 220 V, means rated flux, so the core loses its full 100 W. But with the HV side open, only the 1.5 A no-load current flows, so the copper loss is about 0.1 W. The wattmeter reads core loss alone, which gives Rc = 484 Ω and Xm = 153.9 Ω.',
        },
        sc: {
          title: 'Run the short-circuit test',
          look: 'the meter readings, compared with the open-circuit test.',
          why: 'Only 110 V, 5 % of rated, pushes rated current, 4.55 A, through the shorted transformer. Rated current means full copper loss, 180 W. But 5 % of the voltage means 5 % of the flux and only about 0.25 W of core loss. So the wattmeter reads copper loss, which gives Req = 8.71 Ω and Xeq = 22.6 Ω.',
        },
        lead: {
          title: 'Switch the load to leading',
          look: 'the white point on the regulation curve, and V2.',
          why: 'A leading (capacitive) current flowing through the winding’s leakage reactance raises the voltage instead of dropping it. The regulation turns negative, −1.24 % at full load and 0.8 leading, and V2 under load rises above its 220 V no-load value.',
        },
      },
    },
    induction: {
      machineTitle: (poles: number) =>
        `Three-phase squirrel-cage induction motor · ${poles} poles · 380 V`,
      rideSlow: (factor: string) =>
        `riding with the field: slip shown ${factor}× slower than real time`,
      rideNote: 'stator drawn plain: from here it whirls backwards',
      stalledShort: 'STALLED: load above breakdown torque',
      parts: {
        frame: {
          name: 'Frame',
          body: 'The cast housing. Its fins carry heat away, and its feet bolt the motor down.',
        },
        stator: {
          name: 'Stator core',
          body: 'A stack of thin steel rings with slots round the inside. It guides the magnetic field across the air gap.',
        },
        winding: {
          name: 'Stator winding (A, B, C)',
          body: 'Copper coils in the slots, one set per phase. Fed with three-phase current, together they make a rotating magnetic field.',
        },
        field: {
          name: 'Air gap and rotating field',
          body: 'The narrow gap between stator and rotor. The N and S regions of the field turn round it at synchronous speed.',
        },
        cage: {
          name: 'Rotor cage bars',
          body: 'Aluminium bars joined by a ring at each end, like a squirrel cage. The field induces the currents that make the torque.',
        },
        rotor: {
          name: 'Rotor core',
          body: 'A stack of steel sheets that holds the bars and carries the field. No wires are connected to it.',
        },
        shaft: {
          name: 'Shaft and bearings',
          body: 'Carries the torque out to the load. The orange arrow is the torque on it.',
        },
      },
      controls: {
        view: { label: 'View', stator: 'From the stator', field: 'Ride with the field' },
        load: 'Load torque (< 0: shaft driven)',
        f: 'Supply frequency f',
        drive: { label: 'Supply', vf: 'V/f drive', fixed: 'Fixed voltage' },
        vfNote: (v: string) => `The drive sets the voltage to ${v} V: 380 V × f/50, up to 380 V.`,
        v: 'Supply voltage (line)',
        poles: 'Number of poles P',
        polesOption: (n: number) => `${n} poles`,
        r2: "Rotor resistance R2'",
      },
      numbers: {
        speed: 'Speed n',
        slip: 'Slip s',
        current: 'Stator current I1',
        torque: 'Torque T',
        airGap: 'Air-gap power',
        reactive: 'Reactive power taken in',
      },
      warnStalled: (t: string) =>
        `The load needs more torque than the motor's breakdown maximum (${t} N·m), so it slows down past the peak and stalls, drawing its full starting current until it overheats.`,
      warnOverspeed:
        'The shaft is driven harder than the generating peak, so nothing holds the speed: the machine would run away.',
      warnFieldWeak:
        'Above 50 Hz the drive cannot raise the voltage any more, so V/f falls, the field weakens and the breakdown torque drops.',
      live: {
        running: (n: string, s: string, i: string, t: string) =>
          `Speed ${n} rpm, slip ${s} percent, stator current ${i} amps, torque ${t} newton metres.`,
        stalled: (i: string) => `Stalled: the rotor is at standstill, drawing ${i} amps.`,
      },
      aria: {
        scene: (poles: number, n: string, s: string, i: string, t: string) =>
          `Cutaway of a ${poles}-pole squirrel-cage induction motor seen along the shaft: frame, slotted stator with three-phase winding, air gap with the rotating N and S field, rotor with cage bars and shaft. Speed ${n} rpm, slip ${s} percent, stator current ${i} amps, torque ${t} newton metres.`,
        builder: (on: string) =>
          `Three stator coils 120 degrees apart and the field each makes, with their sum. Phases on: ${on}. Beside it the three phase currents over one cycle.`,
        circuit: (s: string) =>
          `Per-phase equivalent circuit at slip ${s}: supply, stator R1 and X1, magnetising reactance Xm, rotor X2 prime and R2 prime, and the load resistance R2 prime times (1 minus s) over s.`,
        flow: (pin: string, pag: string, pconv: string) =>
          `Power flow: ${pin} in, ${pag} across the air gap, ${pconv} at the shaft, with stator and rotor copper losses peeling off.`,
        curve: (n: string, t: string, bd: string) =>
          `Torque against speed from braking through motoring to generating, with stator current and a draggable load line. Operating point ${n} rpm, ${t} newton metres. Breakdown torque ${bd} newton metres. Use the arrow keys to change the load.`,
      },
      see: {
        title: 'See it: a squirrel-cage motor, cut across',
        intro:
          'Cut through the middle of the most common motor in the world and look along the shaft. The outer ring, the stator, is fixed and carries three sets of copper windings, one for each phase. The inner drum, the rotor, has no wires connected to it at all: just aluminium bars joined at both ends, like a squirrel cage. Hover over or tap a part to find it.',
        watch:
          'The coloured circles in the stator slots are the A, B and C conductors: ⊙ means current coming towards you, ⊗ going away, and a bigger symbol means more current. Together they make the N and S regions that turn round the bore. The green symbols in the rotor bars are the currents the field induces there, and the orange arrow is the torque on the shaft.',
      },
      why: {
        title: 'Why it works: a rotating field drags the rotor',
        field:
          'Three currents 120° apart in time, through three windings 120° apart in space, add up to one magnetic field of constant strength that turns round the stator. Build it yourself: switch on one phase and its field only pulses back and forth along its own axis. Add the other two and the three pulses add up to a field that turns.',
        phasesLabel: 'Phases switched on',
        phase: (name: string, on: boolean) => `Phase ${name}: ${on ? 'on' : 'off'}`,
        three:
          'All three on: the violet arrow keeps the same length, 1.5 times one phase’s peak, and turns once per cycle of the supply.',
        fewer:
          'With one or two phases the arrow changes length as it goes; with one phase it only pulses back and forth and never turns. A single-phase motor needs a trick, such as a second winding with a capacitor, to start.',
        defs: {
          ns: [
            'ns',
            'synchronous speed, the speed of the rotating field, in revolutions per minute (rpm)',
          ],
          f: ['f', 'supply frequency, in hertz (Hz): 50 Hz in Thailand'],
          P: ['P', 'number of poles of the field: 2, 4, 6 …'],
        },
        nowNs: (f: number, poles: number, ns: string) =>
          `Now: ns = 120 × ${f} / ${poles} = ${ns} rpm.`,
        slip: 'The rotor turns a little slower than the field, and that difference, the slip, is what makes the motor work. Because the bars move more slowly than the field, the field sweeps across them, induces a voltage in them and drives current round the cage. Current in a magnetic field feels a force, and the force drags the rotor along after the field.',
        nowSlip: (ns: string, n: string, s: string, fr: string) =>
          `Now: s = (${ns} − ${n}) / ${ns} = ${s} %, so the rotor currents alternate at only ${fr} Hz.`,
        noSlip:
          'If the rotor ever caught up with the field there would be no relative motion: no induced voltage, no rotor current and no torque. So an induction motor always runs a little below synchronous speed, and the more load it carries, the more it slips. Switch the view to “Ride with the field” to watch the rotor slip back.',
      },
      builder: {
        resultant: 'resultant field |B|',
        currents: 'phase currents over one cycle',
      },
      model: {
        title: 'Model it: a transformer whose secondary turns',
        intro:
          'An induction motor is a transformer whose secondary, the rotor cage, is short-circuited and free to turn: the stator is the primary. Its air gap makes the magnetising reactance Xm far smaller than a transformer’s, so the motor draws a sizeable magnetising current even with no load.',
        transformerLink: 'Revisit the transformer chapter →',
        split:
          'The rotor’s induced voltage and its reactance both shrink with slip, so seen from the stator the rotor branch becomes R2′/s + jX2′. Split R2′/s into two parts: R2′ is the real heat in the bars, and the rest, R2′(1 − s)/s, is not a resistor at all: the power it seems to absorb is the mechanical power at the shaft.',
        caption: 'per phase, rotor referred to the stator',
        elements: {
          winding: {
            name: 'R1 and X1, the stator winding:',
            body: 'the copper’s resistance (stator copper loss) and the leakage flux that does not cross the gap.',
          },
          field: {
            name: 'Xm, the air-gap field:',
            body: 'draws the current that magnetises the motor and sets up the rotating field.',
          },
          cage: {
            name: 'R2′ and X2′, the rotor cage:',
            body: 'the bars’ resistance (rotor copper loss) and their leakage, referred to the stator.',
          },
          shaft: {
            name: 'R2′(1 − s)/s, the shaft:',
            body: 'stands for the mechanical load. Its power is the power delivered at the shaft.',
          },
        },
        flowTitle: 'Where the power goes',
        flow: 'Power from the supply first loses a little as heat in the stator copper. The rest crosses the air gap. Of the air-gap power, the fraction s heats the rotor bars and the fraction 1 − s turns the shaft: at 4 % slip, 96 % becomes mechanical power. A motor running with a lot of slip wastes a lot of power in its rotor.',
      },
      flow: {
        input: 'electrical in',
        stator: 'stator copper',
        gap: 'across the air gap',
        rotor: 'rotor copper',
        shaft: 'shaft',
        ratio: (s: string, one: string) => `Pag : Prcu : Pconv = 1 : ${s} : ${one}`,
        reverse: 'generating: power flows from the shaft back to the supply',
      },
      use: {
        title: 'Use it: torque, starting and speed control',
        curve:
          'The torque–speed curve shows the whole machine at once. At standstill the motor gives its starting torque. As it speeds up, the torque rises to a maximum, the breakdown (pull-out) torque, then falls steeply to zero at synchronous speed. The motor settles where its curve crosses the load line. Drag the load line: past the breakdown torque the motor stalls.',
        rotorR:
          'More rotor resistance moves the peak towards standstill without changing its height. That raises the starting torque, but costs more slip, and more rotor loss, while running.',
        startTitle: 'Starting',
        start:
          'Switched straight onto the supply (direct on line), a motor typically draws five to eight times its running current while it starts; this one draws about 4.7 times. Torque goes with the square of the voltage, so lowering the voltage to cut the current cuts the torque even more. Star-delta starting, for a motor whose windings run in delta, starts it in star, so each winding gets 1/√3 of its voltage and both the line current and the torque fall to one third. A soft starter raises the voltage gradually: at a fraction k of rated voltage the current is k times, and the torque k² times, the direct-on-line value. Notice that this motor’s starting torque, 74.3 N·m, is just below its full-load torque, so it could not start a constant full load even direct on line; a fan or pump, whose torque grows with speed, needs very little at standstill. Lower the load and compare.',
        vfTitle: 'Speed control with V/f',
        vf: 'To change speed, change the frequency: ns = 120f/P. A variable-frequency drive keeps the voltage in step with the frequency (V/f constant), so the flux, and the torque the motor can give, stay about the same. Above 50 Hz the drive cannot raise the voltage past the 380 V supply, so the flux weakens and the breakdown torque falls roughly as 1/f².',
        regionsTitle: 'Generating and plugging',
        regions:
          'Drive the shaft faster than the field (s < 0) and the machine becomes a generator: real power flows back to the supply, but it still takes reactive power from the supply to magnetise itself, so it cannot run on its own. Turn the field against the rotation (s > 1), for example by swapping two supply leads, and it brakes hard: this is plugging, and all the power from both ends heats the rotor.',
      },
      curve: {
        title: 'Torque and stator current against speed',
        speed: 'speed n, rpm',
        torqueAxis: 'T, N·m',
        currentAxis: 'I1, A',
        start: 'start',
        breakdown: 'breakdown',
        load: 'load',
        ns: 'ns',
        plugging: 'braking',
        motoring: 'motor',
        generating: 'generator',
        ghost: "dashed: R2' = 0.40 Ω",
        drag: 'Drag up or down on the chart to move the load line, or focus it and use the arrow keys.',
      },
      starting: {
        method: 'Starting method',
        dol: 'Direct on line',
        stardelta: 'Star-delta',
        soft: 'Soft starter',
        softLevel: 'Soft-starter voltage',
        current: 'Starting current',
        torque: 'Starting torque',
        running: 'Running current at full load',
        load: 'Load torque',
        times: (k: string) => `${k}× running`,
        starts: 'starts the load',
        stalls: 'too weak for the load',
      },
      try: {
        noLoad: {
          title: 'Take the load off',
          look: 'the rotor in the “Ride with the field” view, and the slip and torque.',
          why: 'With no load and no friction the rotor catches the field: the slip falls to zero, so the bars no longer move through the field, nothing is induced in them and the torque is zero, exactly what an unloaded motor needs. The stator still draws about 6.1 A to magnetise the machine. A real motor always slips a little, to cover its friction.',
        },
        loadUp: {
          title: 'Load it up',
          look: 'the speed, the slip and the rotor-bar currents.',
          why: 'Raise the load to 150 N·m. The rotor slows to about 1340 rpm, so the slip grows to 10.7 %: the field now sweeps across the bars faster, more current is induced in them, and the torque rises until it matches the load. The stator current rises with it, to about 47 A.',
        },
        rotorR: {
          title: 'Double the rotor resistance',
          look: 'the peak of the torque–speed curve, compared with the dashed one.',
          why: 'With R2′ doubled to 0.8 Ω the peak moves to twice the slip, s = 0.39, but stays at the same 173.3 N·m. The starting torque rises from 74.3 to about 126 N·m. At the same load the slip is exactly doubled, 8 % instead of 4 %: R2′/s, and so the whole circuit, is unchanged, but twice as much of the air-gap power now heats the rotor.',
        },
        starDelta: {
          title: 'Start it star-delta',
          look: 'the starting current and torque in the table.',
          why: 'Starting in star cuts the line current from 101.4 A to 33.8 A, a third. But torque goes with the square of the winding voltage, so the starting torque also falls to a third, 24.8 N·m, far less than the 76.5 N·m load. Star-delta suits loads that need little torque to get going, such as fans and pumps.',
        },
        generate: {
          title: 'Drive the shaft faster than the field',
          look: 'the power-flow diagram, the speed and the reactive power.',
          why: 'Driven at 1560 rpm, 4 % above synchronous speed, the slip is −4 %: the bars now overtake the field, the induced currents reverse and so does the torque. The air-gap power is −14.41 kW, flowing back to the supply. But the machine still takes 7.24 kvar of reactive power from the supply to keep itself magnetised.',
        },
      },
    },
    dc: {
      machineTitle: (conn: string) => `DC machine · ${conn} · 220 V · 2 poles`,
      connNames: {
        separate: 'separately excited',
        shunt: 'shunt field',
        series: 'series field',
        compound: 'compound field',
      },
      connShort: { separate: 'Separate', shunt: 'Shunt', series: 'Series', compound: 'Compound' },
      stalledShort: 'STALLED: Ea = 0, only Ra limits the current',
      runawayShort: 'RUNAWAY: speed off the scale (drawn at 3000 rpm)',
      sparksShort: 'Sparking at the brushes: no interpoles',
      parts: {
        frame: {
          name: 'Yoke and frame',
          body: 'The steel ring that holds the poles. It is also the return path for the flux from one pole to the other.',
        },
        pole: {
          name: 'Main pole (N, S)',
          body: 'Laminated steel poles bolted to the yoke. Their curved shoes spread the flux evenly over the armature.',
        },
        fieldWinding: {
          name: 'Field winding',
          body: 'The coil round each main pole. Its current (the field current If) magnetises the poles and sets the flux Φ.',
        },
        interpole: {
          name: 'Interpole',
          body: 'A narrow pole between the main poles, wound with a few turns that carry the armature current. It cancels the armature’s own field where the brushes are, so they do not spark.',
        },
        armature: {
          name: 'Armature core',
          body: 'The rotating stack of thin steel discs, slotted round the rim. It turns in the flux, which is what makes the voltage Ea.',
        },
        conductors: {
          name: 'Armature winding',
          body: 'Copper conductors in the slots, joined into coils that end on the commutator. They carry the armature current Ia. ⊙ is current towards you, ⊗ away.',
        },
        commutator: {
          name: 'Commutator',
          body: 'A ring of copper segments, insulated from each other with mica, one pair per coil. It turns with the armature and swaps each coil’s connection as the coil passes the brushes.',
        },
        brush: {
          name: 'Carbon brushes (+, −)',
          body: 'Blocks of carbon pressed onto the commutator by springs. They are fixed, so they always connect to the coils that are in the same place: at the neutral axis, halfway between the poles.',
        },
        shaft: {
          name: 'Shaft',
          body: 'Carries the armature and the commutator, and delivers the torque to the load (or takes it from an engine when generating).',
        },
      },
      numbers: {
        speed: 'Speed',
        ia: 'Armature current Ia',
        ea: 'Back EMF Ea',
        eaGen: 'Generated EMF Ea',
        delivered: 'Delivered to the line',
        torque: 'Torque',
      },
      live: {
        running: (n: string, ia: string, ea: string, mode: string) =>
          `${mode}: ${n} rpm, armature current ${ia} A, EMF ${ea} V.`,
        stalled: (ia: string) => `Stalled: armature current ${ia} A.`,
      },
      calc: { connection: (name: string) => `${name.charAt(0).toUpperCase()}${name.slice(1)}` },
      controls: {
        mode: {
          label: 'Works as a',
          motor: 'Motor',
          generator: 'Generator',
          motorOnly: 'Series and compound machines are shown as motors only.',
        },
        conn: 'Field connection',
        load: 'Shaft torque (< 0: driven)',
        loadMotor: 'Load torque',
        rf: 'Field rheostat Rf (higher: weaker field)',
        duty: 'Armature voltage (chopper duty)',
        fieldBreak: 'Break the field circuit',
        fieldReconnect: 'Reconnect the field',
        interpoles: { label: 'Interpoles', on: 'Fitted', off: 'Removed' },
      },
      warn: {
        stalled: (ia: string) =>
          `The load needs more torque than the machine can give, so it stops. With no speed there is no back EMF, and ${ia} A flows: the armature would overheat in seconds.`,
        overspeed:
          'Above 2500 rpm: the armature could fly apart. A real machine trips on overspeed.',
        fieldOpen:
          'The field is broken. Only a trace of flux is left, so the armature must spin enormously fast to make enough back EMF: it runs away.',
        fieldOpenStall:
          'With the field broken there is too little flux for torque, so the motor stalls and draws its full starting current.',
        series:
          'A lightly loaded series motor runs away: little current means little flux, so the speed climbs until something breaks. Never run one without a load.',
      },
      see: {
        title: 'See it: a DC machine, cut open',
        intro:
          'This is a two-pole DC machine seen along the shaft. The fixed part makes a steady magnetic field; the turning part, the armature, carries current. Hover or tap a part to find it in the picture, in the circuit and in the equations.',
        watch:
          'Watch the conductors: everything under the N pole carries current one way (⊙), everything under the S pole the other way (⊗), even though the armature keeps turning. That fixed pattern is the commutator’s work, and it is why the torque always pushes the same way.',
      },
      why: {
        title: 'Why it works: a current in a field feels a force',
        force:
          'A wire carrying current across a magnetic field is pushed sideways. Put a coil on a shaft between two poles, and the push on one side is up, on the other side down: the coil turns.',
        forceDefs: {
          F: ['F', 'force on the wire, in newtons (N)'],
          B: ['B', 'flux density of the field, in teslas (T)'],
          I: ['I', 'current in the wire, in amperes (A)'],
          L: ['L', 'length of wire inside the field, in metres (m)'],
        },
        commutator:
          'But after half a turn each side of the coil is under the other pole. If its current kept the same direction, the force would now turn it back. Try both ways of connecting the coil:',
        collect: {
          label: 'Connect the coil through',
          rings: 'Slip rings',
          commutator: 'A commutator',
        },
        coilsLabel: 'Coils',
        withRings:
          'Slip rings keep the coil connected the same way. Its torque reverses every half turn, so it only rocks; turned by hand it makes AC: the voltage in a turning coil is always AC.',
        withCommutator:
          'The commutator swaps the coil’s connection just as it passes the neutral axis. The torque always acts the same way, and the brushes see the coil’s AC flipped into DC pulses. More coils, spaced round the armature, fill in the dips.',
        equations:
          'A whole armature is many coils, so the push and the voltage add up. Two equations describe every DC machine:',
        defs: {
          Ea: ['Ea', 'EMF made in the armature, in volts (V)'],
          k: ['k', 'machine constant: turns, poles and paths (no unit)'],
          Phi: ['Φ', 'flux per pole, in webers (Wb)'],
          omega: ['ω', 'speed, in radians per second (rad/s); n in rpm = 60ω/2π'],
          Ia: ['Ia', 'armature current, in amperes (A)'],
          T: ['T', 'torque on the armature, in newton-metres (N·m)'],
        },
        now: (kphi: string, w: string, ea: string, ia: string, torque: string) =>
          `now: kΦ = ${kphi} V·s/rad, ω = ${w} rad/s → Ea = ${ea} V;  Ia = ${ia} A → T = ${torque} N·m`,
        noIa: 'Notice that Ia is not in the first equation. Many students expect more current to mean more voltage, because the armature is “where the current is”. But the EMF is made by conductors moving through the flux: only speed and flux set it. The current changes the voltage at the terminals (through the drop Ia·Ra), not Ea itself. Load the motor and Ea falls only because the speed falls.',
      },
      builder: {
        coilEmf: 'coil EMF',
        brushV: 'brush voltage',
        mean: 'average',
        angle: 'coil angle',
        force: 'F = B·I·L',
        torque: 'torque',
        ripple: (pct: string) => `ripple ${pct} % of the average`,
        rings: 'slip rings: the brushes see AC',
        commutator: 'commutator',
        drag: 'Drag the coil round (or use the arrow keys) to set its angle. It turns by itself while playing.',
      },
      model: {
        title: 'Model it: an EMF behind a resistance',
        intro:
          'Electrically the armature is a voltage source Ea in series with its resistance Ra (the copper of the winding, plus the brushes). The field winding is a coil connected one of four ways. Pick a connection: its circuit and its speed–torque curve are side by side.',
        conns: {
          separate:
            'Separately excited: the field has its own supply, so the flux stays fixed whatever you do to the armature. The speed falls only a little with load, and you can set the speed by the armature voltage alone.',
          shunt:
            'Shunt: the field is across the same supply as the armature. On a stiff supply that is the same as separate excitation: nearly constant speed. The line current is the armature current plus the field current.',
          series:
            'Series: the field carries the armature current itself, so the flux grows with the load. Huge torque at low speed (cranes, traction, starter motors), but the speed soars as the load falls.',
          compound:
            'Compound: a shunt field plus a few series turns that strengthen it under load. The speed droops more than a shunt motor’s, but without the series motor’s runaway at light load.',
        },
        kclMotor: (il: string, ia: string, iff: string) =>
          `IL = Ia + If: ${il} A = ${ia} A + ${iff} A`,
        kclGen: (ia: string, il: string, iff: string) =>
          `Ia = IL + If: ${ia} A = ${il} A + ${iff} A (the armature feeds the line and its own field)`,
        kclNone: (ia: string) => `One loop: the line current is the armature current, ${ia} A.`,
        mode: 'Flip “Works as a” to Generator and watch the Ia arrow turn round. The speed, the field and the polarity at the brushes stay the same; only the current reverses, because Ea is now larger than VT and pushes current out into the line.',
        elements: {
          armature: {
            name: 'Ea',
            body: 'the voltage made by the armature turning in the flux: the armature core and its speed.',
          },
          conductors: {
            name: 'Ra',
            body: 'the resistance of the armature winding: the copper in the slots.',
          },
          fieldWinding: {
            name: 'Rf and the field coil',
            body: 'the field winding on the poles, with its rheostat.',
          },
          brush: {
            name: '+ and −',
            body: 'the brushes: where the armature circuit meets the outside world.',
          },
        },
      },
      circuit: {
        supply: 'VT',
        fieldSupply: 'field supply 220 V',
        field: 'field',
        seriesField: 'series field',
        caption: 'Hover an element to find it in the machine.',
      },
      curve: {
        title: 'Speed against torque',
        speed: 'rpm',
        torque: 'shaft torque, N·m',
        safe: 'safe limit 2500 rpm',
        runaway: 'runs away',
        ghost: 'dashed: full field, full voltage',
        drag: 'Drag the operating point sideways (or use the arrow keys) to change the load.',
        motoring: 'motor',
        generating: 'generator',
      },
      use: {
        title: 'Use it: speed, starting and control',
        curve:
          'The machine settles where its curve meets the load. For a shunt motor the curve is nearly flat: from 1121 rpm at no load to 1000 rpm at 50 A.',
        weakTitle: 'Weaker field, higher speed',
        weak: 'Turn up the field rheostat. Less field current means less flux, so the armature must spin faster to make the same back EMF. The torque per ampere also falls, so the current rises to carry the same load. This is how DC motors run above their rated speed.',
        dangerTitle: 'Two ways to destroy a DC motor',
        fieldLoss:
          'Losing the field. If the field circuit breaks while running, only a little residual flux is left. With a light load the motor races to a dangerous speed; with a heavy one it stalls and draws its full starting current. Motor starters include a field-failure trip for this reason.',
        seriesLight:
          'Running a series motor without a load. Its flux comes from the load current, so with no load there is almost no flux and almost no limit on the speed. Series motors are always coupled solidly to their load, never by a belt that might slip off.',
        startTitle: 'Starting',
        start:
          'At the moment of switching on, the armature is not turning, so Ea = kΦω = 0. Nothing opposes the supply but Ra, which is small on purpose: the current would be enormous. A starter puts resistance in series and cuts it out step by step as the back EMF builds up.',
        pwmTitle: 'Speed control with a chopper (PWM)',
        pwm: 'With a separate field, the speed follows the armature voltage almost proportionally. A chopper sets it efficiently: it switches the full voltage on and off thousands of times a second, and the armature’s inductance smooths the current, so the motor responds to the average. Small permanent-magnet motors are controlled the same way.',
        pwmNow: (duty: number, v: string, n: string) =>
          `Duty ${duty} % → average ${v} V → ${n} rpm at this load.`,
        pwmSwitch: 'Switch to a separately excited field to try it',
        reactionTitle: 'Armature reaction and interpoles',
        reaction:
          'The armature current makes a magnetic field of its own, at right angles to the main field. Together they twist the field round, so the place where the conductors cut no flux moves away from the brushes. The coils being switched then still have voltage in them, and the brushes spark. Interpoles, wound with the armature current, cancel that field at the brushes.',
        pm: 'A permanent-magnet DC motor, as in toys, fans and robots, is a separately excited machine whose field is a magnet: fixed flux, speed set by the voltage, torque by the current.',
      },
      starter: {
        label: 'Starter resistance',
        current: 'Ia at switch-on',
        times: 'Times rated current',
        torque: 'Starting torque',
        barLabel: (x: string) => `starting current ${x} times rated`,
        note: (r: string) =>
          `Ia = VT / (Ra + Rstarter). About ${r} Ω holds it to twice rated; as the motor speeds up, Ea rises and the starter is cut out step by step.`,
      },
      pwm: {
        title: 'Chopper output',
        average: (v: string) => `average ${v} V`,
        time: 'ms',
      },
      reaction: {
        main: 'main field',
        armature: 'armature field',
        resultant: 'resultant',
        neutral: 'magnetic neutral',
        brushes: 'brushes',
        interpole: 'interpoles',
        shift: (deg: string) => `neutral moved ${deg}° away from the brushes: sparking`,
        clean: 'interpoles cancel it at the brushes: clean switching',
      },
      try: {
        loadUp: {
          title: 'Load the shunt motor',
          look: 'the speed, the armature current and the conductor symbols.',
          why: 'Raise the load to 150 N·m. The flux is fixed, so T = kΦIa needs more current: Ia rises from 48 to 80.7 A and the conductor symbols grow. The extra Ia·Ra drop takes only 16 V from Ea, so the speed falls just from 1000 to 917 rpm. That is why shunt motors are called constant-speed motors.',
        },
        generate: {
          title: 'Make it a generator',
          look: 'the Ia and IL arrows in the circuit, and the conductor symbols in the machine.',
          why: 'Driving the shaft harder than the load turns the machine into a generator, still turning the same way. The speed rises to 1255 rpm, so Ea = 246 V, more than the 220 V line: current is pushed out. Ia reverses to 52 A out of the armature; 2 A of it feeds the field and 50 A goes to the line, so Ia = IL + If.',
        },
        weakField: {
          title: 'Weaken the field',
          look: 'the speed, the field current and the dashed full-field curve.',
          why: 'Rf goes from 110 to 165 Ω, so If falls from 2 A to 1.33 A and the flux to two-thirds. To make enough back EMF with less flux, the armature must turn faster: 1408 rpm instead of 1000. With less flux each ampere makes less torque, so Ia rises from 48 to 72 A to carry the same load.',
        },
        seriesLight: {
          title: 'Unload a series motor',
          look: 'the speed and the warning.',
          why: 'With only 5 N·m of load a series motor takes just 12.4 A, so its field, which is that same current, is weak. It must spin at about 4200 rpm to make enough back EMF: far past the safe 2500 rpm, and climbing further as the load falls. At full load it runs at about 980 rpm.',
        },
        start: {
          title: 'Switch it on without a starter',
          look: 'the starting current in the starter panel, then move its slider.',
          why: 'At standstill Ea = 0, so only Ra = 0.5 Ω limits the current: 220/0.5 = 440 A, more than nine times rated. Slide the starter resistance to about 1.8 Ω and the current falls to about 96 A, twice rated, still giving about 180 N·m to get going.',
        },
      },
      aria: {
        scene: (conn: string, n: string, ia: string, ea: string, mode: string) =>
          `DC machine, ${conn}, working as a ${mode.toLowerCase()}: ${n} rpm, armature current ${ia} A, EMF ${ea} V. Field poles N on the left and S on the right; conductors under the N pole carry current one way and under the S pole the other.`,
        builder: (collect: string, coils: number) =>
          `One coil between two poles, connected through ${collect.toLowerCase()}, with ${coils} coil${coils > 1 ? 's' : ''}, and its voltage over one turn. Arrow keys turn the coil.`,
        circuit: (conn: string, ia: string, ea: string) =>
          `Circuit of the ${conn} machine: armature current ${ia} A, EMF ${ea} V.`,
        curve: (conn: string, n: string, tl: string) =>
          `Speed against torque for the ${conn} machine; operating point ${n} rpm at ${tl} N·m.`,
        pwm: (duty: number, v: string) => `Chopper voltage, duty ${duty} %, average ${v} V.`,
        reaction: (on: boolean, ia: string) =>
          `Armature reaction at ${ia} A armature current, interpoles ${on ? 'fitted' : 'removed'}.`,
      },
    },
    stepper: {
      machineTitle: (spr: number, poles: number) =>
        `Two-phase stepping motor · ${spr} steps/rev · ${poles}-pole magnet rotor`,
      realTime: 'real time',
      losingShort: 'LOSING STEPS: the load is more than the motor can pull',
      modes: { wave: 'Wave', full: 'Full step', half: 'Half step' },
      parts: {
        frame: {
          name: 'Frame and stator yoke',
          body: 'The steel ring that holds the four stator poles and carries their flux round from one to the next.',
        },
        pole: {
          name: 'Stator pole',
          body: 'A laminated steel tooth pointing at the rotor. When its winding is on it becomes an electromagnet: S where it attracts the rotor’s N poles, N on the pole opposite.',
        },
        winding: {
          name: 'Phase winding (A, B)',
          body: 'Coils on the poles. Phase A is wound on the top and bottom poles, phase B on the left and right. The driver switches each phase on, off or reversed, in a fixed sequence.',
        },
        rotor: {
          name: 'Magnet rotor',
          body: 'A permanent magnet with N and S poles round its rim. The white mark is one of its N poles: watch it move one step at a time.',
        },
        shaft: {
          name: 'Shaft',
          body: 'Turns with the rotor. Each pulse from the driver turns it by exactly one step angle, as long as the load is not too large.',
        },
      },
      numbers: {
        stepAngle: 'Step angle',
        speed: 'Speed',
        pullOut: 'Pull-out torque',
        lag: 'Lag behind the field',
        slipping: 'slipping',
      },
      live: {
        running: (rate: string, angle: string, rpm: string, lag: string) =>
          `${rate} steps per second, ${angle}° per step, ${rpm} rpm, ${lag}° behind.`,
        losing: (load: string, po: string) =>
          `Losing steps: load ${load} mN·m is above the pull-out torque ${po} mN·m.`,
      },
      calc: {
        rotor: (pairs: number) => `rotor: Nr = ${pairs} pole pair${pairs > 1 ? 's' : ''}`,
        steps: 'full steps per rev',
        sequence: 'sequence',
        losing: 'load above pull-out torque: the rotor cannot keep up and loses steps',
      },
      controls: {
        stepBack: '◀ one step',
        stepForward: 'one step ▶',
        mode: 'Drive sequence',
        rate: 'Step rate (steps per second)',
        load: 'Load torque',
        dir: 'Direction',
        cw: 'Clockwise',
        ccw: 'Anticlockwise',
        spr: 'Rotor',
        sprOption: (n: number, deg: string) => `${n} steps (${deg}°)`,
      },
      warn: {
        overHolding: (h: string) =>
          `The load is more than even the holding torque (${h} mN·m): the motor cannot hold its position, let alone step.`,
        losing: (po: string, rate: string) =>
          `At ${rate} steps/s the motor can pull only ${po} mN·m. The field moves on without the rotor, and the position is lost: nothing tells the driver.`,
      },
      see: {
        title: 'See it: a stepping motor, cut open',
        intro:
          'A stepping motor turns in exact steps instead of spinning freely. Its stator has four poles wound as two phases, A and B; its rotor is a permanent magnet. Hover or tap a part to find it.',
        watch:
          'Watch the poles that are switched on (their winding shows current, ⊙ and ⊗) and the white mark on the rotor. Each time the driver moves on one state, the rotor’s nearest N pole is pulled under the new S pole, and the mark jumps by one step angle. The violet arrow is the stator field.',
        sequenceTitle: 'The drive sequence',
        sequence:
          'The driver repeats a fixed list of states. “A+” means phase A on with current one way, “A−” the other way. The motor turns one step per state, and runs backwards if the list is read backwards.',
        sequenceNote: (mode: string, angle: string) =>
          `${mode}: each state moves the rotor ${angle}°.`,
      },
      why: {
        title: 'Why it works: magnets line up',
        attract:
          'Opposite poles attract. An energised stator pole is a magnet too, so it pulls the nearest opposite rotor pole into line with it, and holds it there. That resting place is called a detent.',
        curve:
          'Turn the rotor away from its detent and the stator pulls it back, harder the further you turn it, up to a peak one full step away. Beyond two full steps it is pulled on to the next detent instead. Drag the point to twist the rotor by hand and watch the machine above.',
        defs: {
          T: ['T', 'torque pulling the rotor back, in newton-metres (N·m)'],
          Th: ['Th', 'holding torque: the peak of the curve (N·m)'],
          Nr: ['Nr', 'rotor pole pairs (no unit)'],
          theta: ['θe', 'how far the shaft is from its detent, in degrees'],
        },
        step: 'Each state of the sequence turns the stator field by a quarter of a magnetic cycle, so the rotor moves a quarter of a pole pair: the more rotor poles, the smaller the step. A load does not stop the motor, it just holds the rotor a little behind its detent, as far as it takes for the pull to match the load.',
        now: (pairs: number, spr: number, angle: string) =>
          `now: Nr = ${pairs} → ${spr} steps per revolution → ${angle}° per step`,
      },
      torqueAngle: {
        title: 'Torque against angle from the detent',
        angle: 'shaft angle from detent',
        torque: 'mN·m',
        holding: (v: string) => `peak ${v} mN·m`,
        load: (v: string) => `load ${v} mN·m`,
        detent: 'rests here',
        fullStep: 'one full step',
        drag: 'Drag the point to turn the rotor by hand (or use the arrow keys; Enter lets go). Let go and it springs back to rest.',
        now: (deg: string, v: string) => `${deg}° → ${v} mN·m`,
      },
      model: {
        title: 'Model it: each phase is R and L',
        intro:
          'Each phase winding is a coil of copper: a resistance R and an inductance L in series. When the driver switches it on, the current cannot jump: it rises towards V/R along an exponential with time constant τ = L/R. Here R = 10 Ω, L = 20 mH and V = 12 V, so τ = 2 ms and the full current is 1.2 A.',
        now: (rate: string, pct: string) =>
          `at ${rate} steps/s the mean current while on is ${pct} % of full`,
        torque:
          'The torque goes with the current. At a few steps per second each phase is on for a long time compared with τ, so the current reaches 1.2 A and the motor gives its full torque. At hundreds of steps per second the phase is switched off again before the current has risen, and the torque falls.',
        driver:
          'Real drivers fight this by using a higher supply voltage and limiting the current electronically (a chopper drive), so the current rises faster. The winding’s back EMF, which grows with speed, takes more torque away at high rates still.',
      },
      phase: {
        title: 'Phase A current',
        time: 'ms',
        current: 'A',
        full: (a: string) => `V/R = ${a} A`,
        on: 'shaded: phase switched on',
        tau: (ms: string) => `τ = ${ms} ms`,
      },
      pullOut: {
        title: 'Pull-out torque against step rate',
        rate: 'steps per second (log scale)',
        torque: 'mN·m',
        runs: 'keeps step',
        loses: 'loses steps',
        drag: 'Drag the point: sideways sets the step rate, up and down the load (or use the arrow keys).',
      },
      use: {
        title: 'Use it: how fast, how much load',
        curve:
          'The pull-out curve is the most load the motor can carry at each step rate without losing steps. Keep the operating point under the curve, with a margin: a stepping motor has no feedback, so a lost step is never corrected.',
        modesTitle: 'Wave, full step or half step',
        modes:
          'Wave drive switches one phase on at a time: simple, but only 1/√2 of the torque. Full step switches both phases on, for the full holding torque. Half step alternates between the two: twice as many positions (finer movement and smoother running) at the cost of uneven torque.',
        openLoopTitle: 'Open loop',
        openLoop:
          'A stepping motor’s position is known by counting pulses, with no sensor at all. This is why they are used in 3D printers, plotters and camera lenses. Accelerate gently (a ramp of step rates) and keep under the pull-out curve, and the count stays true.',
        compare:
          'Compare the DC machine: it runs smoothly at any speed and needs feedback to hold a position. The stepping motor holds a position by itself, but only in steps, and only below its pull-out curve.',
      },
      try: {
        oneStep: {
          title: 'Watch one step',
          look: 'the energised poles and the white mark on the rotor.',
          why: 'At one step a second you can follow it. In full step two phases are on; the rotor’s N poles settle where those two S faces pull equally. The next state turns the field a quarter of a cycle, and the rotor follows by 18°, a quarter of its pole-pair pitch of 72°: 20 steps per revolution, 3 rpm.',
        },
        halfStep: {
          title: 'Switch to half step',
          look: 'the step angle and the number of coils on at each state.',
          why: 'Half step puts a one-phase state between each pair of two-phase states, so the field turns only an eighth of a cycle each time: 9° per step and 40 positions per revolution. The holding torque now alternates between 60 mN·m (two phases on) and 42 mN·m (one).',
        },
        loadLag: {
          title: 'Put a load on it',
          look: 'the torque–angle curve and where the rotor rests.',
          why: 'With 30 mN·m of load the rotor settles where the pull back equals the load: half the 60 mN·m peak, so sin(5θ) = 0.5 and it sits 6° behind its detent. Raise the load and it sits further behind, up to one full step (18°) at the peak. Beyond that it is pulled out of step.',
        },
        speedUp: {
          title: 'Step too fast',
          look: 'the pull-out curve and the warning.',
          why: 'At 1000 steps/s each phase is on for only 2 ms, one time constant, so its current averages just 37 % of full. The pull-out torque falls to 22 mN·m, below the 30 mN·m load: the motor loses steps. Drag the point left: below about 600 steps/s it keeps step again.',
        },
        wave: {
          title: 'Try wave drive under load',
          look: 'the three curves at 200 steps/s.',
          why: 'Wave drive has one phase on at a time, so its holding torque is only 42 mN·m, and each phase has only one step’s time to build up current. At 200 steps/s it pulls just 27 mN·m and loses steps; full step pulls 48 mN·m at the same rate and keeps going.',
        },
      },
      aria: {
        scene: (spr: number, mode: string, rate: string, angle: string, losing: boolean) =>
          `Two-phase stepping motor with ${spr} steps per revolution, ${mode.toLowerCase()} drive at ${rate} steps per second, ${angle}° per step${losing ? ', losing steps' : ''}. Four stator poles around a magnet rotor; the energised poles pull the rotor into line.`,
        torqueAngle: (po: string, load: string) =>
          `Torque against angle from the detent, peak ${po} mN·m, load ${load} mN·m. Arrow keys twist the rotor.`,
        phase: (rate: string, pct: string) =>
          `Phase current at ${rate} steps per second: mean ${pct} % of full current while switched on.`,
        pullOut: (rate: string, load: string, po: string) =>
          `Pull-out torque against step rate; operating point ${rate} steps per second, load ${load} mN·m, pull-out ${po} mN·m. Arrow keys move it.`,
      },
    },
    synchronous: {
      machineTitle: (rotor: 'round' | 'salient', poles: number, rpm: string, motoring: boolean) =>
        `${rotor === 'round' ? 'Round-rotor' : 'Salient-pole'} synchronous ${motoring ? 'motor' : 'generator'} · ${poles} poles · ${rpm} rpm`,
      rotorNames: { round: 'Round rotor', salient: 'Salient poles' },
      pf: { lag: 'lagging', lead: 'leading', unity: 'unity' },
      parts: {
        frame: {
          name: 'Frame',
          body: 'The cast housing with cooling fins and feet. It holds the stator core and the bearings that carry the shaft.',
        },
        stator: {
          name: 'Stator core',
          body: 'A stack of thin steel sheets (laminations) with slots round the bore, the same as in an induction motor. Laminating stops eddy currents in the iron.',
        },
        winding: {
          name: 'Armature winding (stator)',
          body: 'Three-phase copper coils in the stator slots, coloured by phase A, B and C. This is where the power goes in or out: the rotor’s field induces the EMF E here, and the current I flows here.',
        },
        field: {
          name: 'Rotating field (air gap)',
          body: 'The three phase currents add up to a field that turns round the bore at synchronous speed, 120·f/P. The solid arrow shows its axis.',
        },
        rotor: {
          name: 'Rotor (electromagnet)',
          body: 'A steel rotor magnetised by direct current, so it has fixed N and S poles. It turns at exactly synchronous speed, locked to the stator field, with its axis (the red dashed arrow) an angle δ away.',
        },
        fieldWinding: {
          name: 'Field winding',
          body: 'Copper coils on the rotor carrying DC, the field current. More field current makes a stronger rotor magnet, and so a larger EMF E.',
        },
        slipRings: {
          name: 'Slip rings and brushes',
          body: 'Two whole copper rings on the shaft with carbon brushes pressing on them. They carry the DC field current onto the turning rotor.',
        },
        shaft: {
          name: 'Shaft',
          body: 'Joins the rotor to the turbine or engine that drives it (generator) or to the load it drives (motor).',
        },
      },
      scene: {
        statorField: '→ stator field axis',
        rotorField: '⇢ rotor (field) axis',
        delta: (deg: string, electrical: boolean) =>
          `δ = ${deg}°${electrical ? ' (electrical)' : ''}`,
        losing: 'OUT OF STEP: the rotor is slipping poles',
        speed: (rpm: string) => `${rpm} rpm, locked to the field`,
        slipSpeed: 'not locked: slipping poles',
        inset: { title: 'Slip rings (side view)', dc: 'DC field supply' },
      },
      numbers: {
        delta: 'Load angle δ',
        current: 'Armature current I',
        pf: 'Power factor',
        reactive: 'Reactive power Q',
        slipping: 'slipping',
        shaft: 'Shaft power',
        pMax: 'Most it can carry',
        field: 'Field (E)',
      },
      live: {
        running: (delta: string, i: string, pf: string, q: string) =>
          `Locked in step. Load angle ${delta}°, current ${i} pu, power factor ${pf}, reactive power ${q} pu.`,
        lost: (pMax: string) =>
          `Out of step: the shaft power is more than the ${pMax} pu the field can hold.`,
      },
      controls: {
        rotor: 'Rotor',
        p: 'Shaft power P',
        pGen: 'Positive: a turbine drives the shaft, and the machine sends power to the grid (generator).',
        pMotor:
          'Negative: a load brakes the shaft, and the machine takes power from the grid (motor).',
        e: 'Field current, as the EMF E it induces',
      },
      warnLost: (pMax: string) =>
        `Out of step. With this field, the most power the magnetic link can carry is ${pMax} pu. Lower P or raise the field to lock in again.`,
      warnNearLimit: (deg: string) =>
        `Close to the edge: the peak of the power curve is at δ = ${deg}°. A small extra push and it falls out of step.`,
      aria: {
        scene: (rotor: string, rpm: string, delta: string) =>
          `Cutaway of a synchronous machine with a ${rotor.toLowerCase()}, turning at ${rpm} rpm, locked to the stator field with a load angle of ${delta} degrees.`,
        sceneLost:
          'Cutaway of a synchronous machine that has fallen out of step: the rotor slips past the stator field.',
        spring: (delta: string, p: string) =>
          `The stator and rotor field axes ${delta} degrees apart, joined by a spring pulling with ${p} pu of power.`,
        curve: (pMax: string, p: string) =>
          `Power against load angle. Peak ${pMax} pu. Shaft power ${p} pu. Drag, or use the arrow keys, to change the power.`,
        circuit:
          'Per-phase circuit: the EMF E behind the synchronous reactance Xs and the resistance Ra, connected to the grid voltage V, with the field coil that sets E.',
        phasor: (e: string, delta: string, i: string, pf: string) =>
          `Phasor diagram: E ${e} pu at ${delta} degrees, V 1 pu, current ${i} pu at power factor ${pf}. Drag the tip of E, or use the arrow keys: up and down change the field, left and right change the angle.`,
        vcurve: (p: string, e: string, i: string) =>
          `V-curves: armature current against field at ${p} pu power. Field ${e} pu, current ${i} pu. Drag sideways, or use the arrow keys, to change the field.`,
        grid: (lamps: string, phase: string) =>
          `Synchronising panel with three lamps across the open breaker and a synchroscope. Incoming machine ${lamps}. Phase difference at the last breaker attempt: ${phase} degrees.`,
      },
      try: {
        loadUp: {
          title: 'Open the turbine',
          look: 'Watch the red dashed rotor axis in the machine, and the spring in Why it works.',
          why: 'More power from the turbine pushes the rotor ahead of the stator field until the magnetic pull balances it: (E·V/Xs)·sin δ = P. With E = 1.5 pu and P = 1.0 pu that is δ = 53°. The rotor swings a little before it settles, like a mass on a spring. It never speeds up: it stays at 3000 rpm.',
        },
        pullOut: {
          title: 'Push past the peak',
          look: 'Watch the rotor slip past the stator field, and the warning.',
          why: 'With E = 1.5 pu the most the link can carry is E·V/Xs = 1.25 pu, at δ = 90°. 1.3 pu is more than that, so no angle balances it: the rotor slips a pole at a time and the machine is out of step (loses synchronism). Raise the field to 1.7 pu and it locks in again, at δ ≈ 67°.',
        },
        overExcite: {
          title: 'Strong field: over-excited',
          look: 'Look at the phasor diagram and the key numbers.',
          why: 'With P = 0.8 pu and E = 1.97 pu the current is exactly 1 pu at power factor 0.8 lagging, and Q = +0.6 pu: the machine sends reactive power to the grid as well as real power. E reaches past V, so the drop jXs·I leans to the right and I lags behind V. δ is 29°.',
        },
        underExcite: {
          title: 'Weak field: under-excited',
          look: 'Watch the operating point on the V-curve and the power factor.',
          why: 'Same power, field down to E = 1.0 pu. The current is still 1 pu, but now at 0.8 leading, and Q = −0.6 pu: the grid has to supply the magnetising the weak field no longer does. The load angle has grown to 74°, close to the edge, so an under-excited machine is easier to knock out of step.',
        },
        synchronise: {
          title: 'Put it on the grid',
          look: 'Watch the three lamps and the synchroscope, then press Close breaker when the lamps are dark.',
          why: 'Voltage and sequence now match and the machine runs 0.05 Hz fast, so the phase difference creeps round once every 20 s. All three lamps brighten and dim together. When they are dark the two voltages are in step and nothing pushes current through the breaker: close it then and the machine joins smoothly. Running slightly fast means it picks up a little load as a generator once it is on.',
        },
      },
      see: {
        title: 'See it: a magnet locked to a rotating field',
        before: 'Before this chapter it helps to know ',
        generatorLink: 'how a turning magnet makes AC (the generator lab)',
        and: ' and ',
        threePhaseLink: 'three-phase voltages',
        intro:
          'Outside, a synchronous machine looks like an induction motor: the same frame, the same laminated stator with a three-phase winding. The difference is the rotor. Here it is an electromagnet fed with direct current, so its poles are fixed on the iron. It turns at exactly the speed of the stator’s rotating field, synchronous speed, with no slip. Every big power-station generator is one of these. Tap a part to find it in the machine.',
        rings:
          'The DC reaches the turning rotor through slip rings: two whole rings, one for + and one for −. A DC machine’s commutator is different: it is cut into segments, so it reverses the coil connections every half turn. Slip rings never switch anything. The rotor’s DC stays DC.',
        watch:
          'The solid arrow is the stator field and the dashed red arrow is the rotor’s. They turn together. Change the shaft power and watch the angle between them, δ, open or close.',
      },
      why: {
        title: 'Why it works: a magnetic spring',
        lock: 'The rotor is a magnet and the stator field is a magnet turning round it. Opposite poles attract, so the rotor is dragged round at the field’s speed. The pull acts like a spring between the two axes: with no load they line up, and when the turbine pushes harder the rotor moves ahead, the spring stretches, and it pulls back harder. In a motor the load holds the rotor back, so it falls behind (δ < 0).',
        defs: {
          P: ['P', 'real power, per phase, in per unit (pu): a fraction of the machine’s rating'],
          E: ['E', 'the EMF the rotor’s field induces in one phase, pu. Set by the field current'],
          V: ['V', 'the grid voltage at the terminals, 1 pu = 220 V phase (380 V line)'],
          Xs: [
            'Xs',
            'synchronous reactance, pu: the stator winding’s own reactance plus the effect of its current on the field',
          ],
          δ: [
            'δ',
            'load angle (power angle): how far the rotor field is ahead of V, in electrical degrees',
          ],
        },
        now: (e: string, delta: string, p: string) =>
          `Now: E = ${e} pu, δ = ${delta}°, so P = ${e} × 1 / 1.2 × sin ${delta}° = ${p} pu`,
        nowLost: (e: string, pMax: string) =>
          `Now: E = ${e} pu, so the most it can carry is ${e} × 1 / 1.2 = ${pMax} pu, which is less than P`,
        past90:
          'The pull is strongest at δ = 90°, where the poles are half-way between attracting and repelling. Past that, stretching further makes the pull weaker, not stronger, so the rotor runs away from the field and slips poles (it loses synchronism). That peak, E·V/Xs, is the most power the machine can carry with this field. A stronger field raises it.',
        salientTitle: 'Salient poles: a second, smaller pull',
        salient:
          'A salient-pole rotor has poles that stick out (salient poles), with wide air gaps between them. Iron is easier for flux than air, so the rotor would line up with the stator field even with no field current at all: a reluctance pull. It adds a sin 2δ term that peaks at 45°, so the total curve peaks a little before 90° and goes higher.',
        salientDefs:
          'Xd is the reactance along the poles (d axis, small gap) and Xq between them (q axis, wide gap): here 1.2 and 0.8 pu. For a round rotor Xd = Xq = Xs and the second term vanishes.',
        showSalient: 'Show the salient-pole curve',
      },
      spring: {
        stator: 'stator field',
        rotor: 'rotor field',
        pull: (p: string) => `pull: P = ${p} pu`,
        snapped: 'snapped: no angle can carry this power',
      },
      curve: {
        title: 'Power against load angle',
        delta: 'δ (electrical °)',
        power: 'P (pu)',
        generating: 'generator',
        motoring: 'motor',
        lost: 'unstable',
        shaft: (p: string) => `shaft power ${p} pu`,
        peak: (p: string, deg: string) => `peak ${p} pu at ${deg}°`,
        field: 'Grey dashed line: the part from the field current.',
        reluctance:
          'Grey dotted line: the reluctance part (sin 2δ). The orange curve is their sum.',
        drag: 'Drag along the curve, or use the arrow keys, to set the shaft power.',
      },
      model: {
        title: 'Model it: E behind a reactance',
        intro:
          'Per phase, the machine is a voltage source E (the rotor’s field cutting the stator winding) behind the synchronous reactance Xs and a small resistance Ra. The terminals are tied to the grid, which holds V fixed. Hover an element to find its part in the machine.',
        elements: {
          rotor: {
            name: 'E, the EMF:',
            body: 'made by the turning rotor field. Its size follows the field current; its angle δ follows the rotor’s position.',
          },
          winding: {
            name: 'jXs and Ra:',
            body: 'the stator winding. Xs covers both its leakage and armature reaction (the stator current’s own field). Ra is small enough to ignore here.',
          },
          fieldWinding: {
            name: 'Field coil:',
            body: 'a separate DC circuit. It is not in the AC loop: it only sets how big E is.',
          },
          slipRings: {
            name: 'Slip rings:',
            body: 'feed that DC to the rotor. They carry no AC power.',
          },
        },
        equation:
          'For a generator the current flows out, so E = V + jXs·I (with Ra = 0). For a motor the current flows in, E = V − jXs·I. V is fixed by the grid, so the field sets E’s length and the shaft power sets its angle.',
        noPhasor:
          'Out of step: there is no steady phasor diagram. Lower the shaft power or raise the field.',
        read: 'Read it like this. I is always at right angles to the drop jXs·I. Drag E round (bigger δ) and the drop grows upward, so I grows in phase with V: more real power. Drag E longer (stronger field) at the same power and the drop leans right, so I swings to lagging: the machine sends reactive power out. A shorter E leans the drop left and I leads.',
        salientNote:
          'With salient poles the drop splits into jXd·Id + jXq·Iq along and across the poles. The diagram shows the total drop; the numbers use both reactances.',
      },
      phasor: {
        title: 'Phasor diagram (per unit)',
        drop: 'jXs·I',
        dropSalient: 'jXd·Id + jXq·Iq',
        drag: 'Drag the tip of E: farther round is more power, longer is more field. Arrow keys: up and down change the field, left and right change δ.',
        pq: (p: string, q: string, state: string) => `P ${p} · Q ${q} · ${state}`,
        states: { under: 'under-excited', normal: 'unity pf', over: 'over-excited' },
      },
      circuit: { field: 'field (DC)', grid: 'grid', caption: 'one phase, per unit' },
      use: {
        title: 'Use it: field sets the reactive power',
        excitation:
          'On the grid, V and f are fixed, and the shaft power sets P. The one thing left to choose is the field current, and it decides the reactive power Q. Each V-curve is one shaft power: the current is smallest at unity power factor and rises either side.',
        states: {
          under: {
            name: 'Under-excited (weak field):',
            body: 'E is short. The machine draws reactive power from the grid (Q < 0), its current leads V, and δ is large, so it is closer to falling out of step.',
          },
          normal: {
            name: 'Normally excited:',
            body: 'just enough field for unity power factor. The current is the smallest it can be for this power.',
          },
          over: {
            name: 'Over-excited (strong field):',
            body: 'E is long. The machine sends reactive power to the grid (Q > 0) and its current lags V, as a generator. A motor run like this improves a factory’s power factor, like a capacitor bank.',
          },
        },
        condenser:
          'Run a synchronous motor with no shaft load and vary only its field and you have a synchronous condenser: a spinning machine that supplies or absorbs reactive power on demand to hold the grid voltage up.',
        syncTitle: 'Putting the machine on the grid',
        sync: 'A machine cannot just be switched onto a live grid. If its voltage is not in step with the grid’s at the instant the breaker closes, the difference drives a huge current through the windings and a violent jolt through the shaft. Before closing, four things must match:',
        conditions: [
          'Voltage: the same size (here, within 5 %).',
          'Frequency: almost the same (within 0.2 Hz), slightly fast so it takes load.',
          'Phase sequence: A-B-C in the same order as the grid. A wrong sequence can never be in step.',
          'Phase angle: in step at the instant of closing (within 10°).',
        ],
        after:
          'Once the breaker is closed the grid holds the machine at 50 Hz. From then on opening the turbine gives more power (δ grows) and raising the field gives more reactive power: exactly the controls above.',
      },
      vcurve: {
        title: 'V-curves: current against field',
        e: 'field, as E (pu)',
        i: 'I (pu)',
        under: '← under-excited, leading',
        over: 'over-excited, lagging →',
        unity: 'unity pf',
        limit: 'stability limit',
        curve: (p: string) => `P = ${p}`,
        drag: 'Drag the point sideways, or use the arrow keys, to change the field current.',
      },
      grid: {
        grid: 'Grid: 220 V, 50 Hz, A-B-C',
        incoming: 'Incoming machine',
        lamps: 'lamps across the open breaker',
        scope: 'Synchroscope',
        fast: 'fast',
        slow: 'slow',
        waves: 'Phase A: grid (solid) and machine (dashed)',
        voltage: 'Machine voltage (field current)',
        frequency: 'Machine frequency (turbine speed)',
        sequence: 'Phase sequence',
        nudge: { back: 'Retard 10°', ahead: 'Advance 10°' },
        breaker: 'Close breaker',
        reset: 'Open the breaker and try again',
        checks: {
          voltage: (dv: string) => `Voltage difference ${dv} V (limit ±11 V)`,
          frequency: (df: string) => `Frequency difference ${df} Hz (limit ±0.20 Hz)`,
          sequence: (ok: boolean): string =>
            ok ? 'Phase sequence A-B-C, matches' : 'Phase sequence A-C-B, wrong',
          phase: (lim: string) => `Phase: close inside ±${lim}°, when the lamps are dark`,
        },
        closed: (surge: string) => `Closed in step. Surge current only ${surge} pu.`,
        tripped: (surge: string) =>
          `Tripped! The breaker closed out of step: a surge of about ${surge} pu hit the windings.`,
        faults: {
          sequence:
            'Wrong phase sequence: two phases are swapped, so the lamps light one after another instead of together. Swap two leads.',
          voltage: 'Voltage mismatch: adjust the field current until the voltages match.',
          frequency:
            'Frequency too far off: the phases slide past each other too fast. Trim the turbine speed.',
          phase:
            'Out of phase at the instant of closing: wait until the lamps are dark and the synchroscope points to 12 o’clock.',
        },
        locked: 'The lamps stay dark: the machine is now held in step by the grid, at 50 Hz.',
        still:
          'Reduced motion: the phase stands still. Use Advance and Retard to bring it to 12 o’clock.',
        realTime: 'Real time: the lamps beat at the frequency difference.',
      },
    },
  },
};

export type Messages = typeof en;
