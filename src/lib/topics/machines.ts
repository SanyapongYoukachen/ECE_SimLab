import type { MachineChapter } from '@/lib/state/schemas';
import type { Topic } from './types';

/**
 * Electrical Machines chapters. Worked examples use the simulator's default
 * values, so the numbers in the text are the numbers on screen.
 */
export const MACHINE_TOPICS: readonly Topic<MachineChapter>[] = [
  {
    module: 'machines',
    slug: 'transformer',
    mode: 'transformer',
    seo: {
      title: 'Transformer Simulator — Turns Ratio, Tests & Efficiency',
      description:
        'Interactive transformer: see flux in a laminated core, drag the turns ratio, run open- and short-circuit tests, and find the regulation and peak efficiency.',
      keywords: [
        'transformer simulator',
        'how a transformer works',
        'transformer turns ratio',
        'open circuit test',
        'short circuit test',
        'transformer equivalent circuit',
        'voltage regulation',
        'transformer efficiency',
        'หม้อแปลงไฟฟ้า',
        'การทดสอบหม้อแปลง',
      ],
      teaches: [
        'Faraday’s law in a transformer',
        'Turns ratio',
        'Core losses',
        'Equivalent circuit',
        'Open- and short-circuit tests',
        'Voltage regulation and efficiency',
      ],
    },
    text: {
      en: {
        nav: 'Transformer',
        h1: 'The transformer: flux, turns ratio, tests and efficiency',
        lead: 'Cut a transformer open and watch a changing flux carry power from one coil to the other. Drag the turns, run the two standard tests, and find how far the voltage sags and where the efficiency peaks.',
        card: 'Flux in a laminated core, E = 4.44 f N Φ and the turns ratio, the equivalent circuit, open- and short-circuit tests, regulation and efficiency.',
        sections: [
          {
            heading: 'How a transformer works',
            body: [
              'A transformer is two coils on one steel core, with no electrical connection between them. Alternating current in the primary coil sets up an alternating magnetic flux in the core, and that flux passes through the secondary coil as well.',
              'A changing flux induces a voltage in every turn it passes through. Both coils share the same flux, so each turn on either coil gets the same voltage, and the coil voltages are in the ratio of their turns. Direct current gives a steady flux, which induces nothing once the current has settled: a transformer needs AC.',
            ],
            formulas: [
              'E = 4.44 · f · N · Φmax',
              'V1/V2 = N1/N2 = a',
              'I1/I2 = N2/N1   (ideal transformer)',
            ],
          },
          {
            heading: 'The core: why it is laminated',
            body: [
              'The changing flux also induces voltages in the steel itself, which drive circulating eddy currents that heat the core. Building the core from thin, insulated sheets of silicon steel cuts those currents down to thin loops. For a thin sheet, eddy-current loss grows with the square of its thickness.',
              'Magnetising the steel one way and then the other also costs a little energy each cycle: the hysteresis loss, equal to the area of the steel’s B–H loop. Together these make the core loss, which is present whenever the transformer is energised, with or without load.',
            ],
            formulas: ['Pe ∝ t² · f² · Bmax²', 'Ph ∝ f · Bmaxⁿ   (n ≈ 1.6 to 2)'],
          },
          {
            heading: 'The equivalent circuit',
            body: [
              'A real transformer is modelled as an ideal one plus four kinds of element. The winding resistances R1 and R2 cause copper loss. The leakage reactances X1 and X2 represent flux that links one coil but not the other. In parallel with the supply, Rc represents core loss and Xm the current that magnetises the core.',
              'To combine both windings in one circuit, one side is referred to the other: impedances are multiplied by a², voltages by a, and currents divided by a. For regulation and efficiency the parallel branch is usually moved to the supply terminals, which leaves one series impedance Req + jXeq.',
            ],
            formulas: [
              "R2' = a² · R2,   X2' = a² · X2",
              "V2' = a · V2,   I2' = I2 / a",
              "Req = R1 + R2',   Xeq = X1 + X2'",
            ],
          },
          {
            heading: 'Open-circuit and short-circuit tests',
            body: [
              'The open-circuit test applies rated voltage to one winding, usually the LV side, with the other open. Rated voltage means rated flux and full core loss, but only the small no-load current flows, so copper loss is negligible and the wattmeter reads core loss.',
              'The short-circuit test shorts one winding, usually the LV side, and raises the voltage on the other until rated current flows. That takes only a few per cent of rated voltage, so flux and core loss are negligible and the wattmeter reads full-load copper loss.',
            ],
            formulas: [
              'OC:  Rc = V² / P,   Im = √(I² − (P/V)²),   Xm = V / Im',
              'SC:  Zeq = V / I,   Req = P / I²,   Xeq = √(Zeq² − Req²)',
            ],
          },
          {
            heading: 'Voltage regulation',
            body: [
              'Load current through Req and Xeq drops voltage inside the transformer, so the secondary voltage changes between no load and full load. Voltage regulation is that change as a percentage of the full-load voltage. Lagging loads give the largest regulation; with a leading load the drop across Xeq can raise the voltage, and the regulation becomes negative.',
            ],
            formulas: [
              'VR = (V2,no load − V2,full load) / V2,full load × 100 %',
              'VR ≈ (I·Req·cos θ ± I·Xeq·sin θ) / V   (+ lagging, − leading)',
            ],
          },
          {
            heading: 'Efficiency',
            body: [
              'Efficiency is output power divided by input power. Core loss is constant while the transformer is energised, and copper loss grows with the square of the load. Efficiency therefore peaks at the load where the two losses are equal. Distribution transformers are designed to peak below full load, because they spend most of the day lightly loaded.',
            ],
            formulas: [
              'η = Pout / (Pout + Pcore + Pcu)',
              'Pcu = x² · Pcu,rated   (x = fraction of full load)',
              'ηmax at x = √(Pcore / Pcu,rated)',
            ],
          },
          {
            heading: 'Three-phase connections: Y and Δ',
            body: [
              'Three single-phase windings can be connected in star (Y) or delta (Δ). In star, each winding sits between a line and the neutral, so the line voltage is √3 times the winding voltage. In delta, each winding sits between two lines, so the line current is √3 times the winding current. A star-connected LV winding gives the familiar Thai supply: 220 V from line to neutral and 380 V between lines.',
            ],
            formulas: [
              'Y:  VL = √3 · Vph,   IL = Iph',
              'Δ:  VL = Vph,   IL = √3 · Iph',
              'S = √3 · VL · IL',
            ],
          },
          {
            heading: 'The autotransformer',
            body: [
              'An autotransformer uses one winding with a tap instead of two separate windings. Part of the winding carries both the input and the output current, so it needs less copper and is smaller, lighter and more efficient, and the saving is greatest when the voltage ratio is close to 1. The price is that there is no isolation: the LV side is connected to the HV side, so a fault can put high voltage on the low-voltage circuit.',
            ],
            formulas: ['transformed power = S · (1 − VLV / VHV)'],
          },
          {
            heading: 'Polarity and parallel operation',
            body: [
              'Winding terminals are marked, often with dots, to show which ends rise in voltage together. Polarity matters whenever windings are connected to each other. Two transformers may be run in parallel to share a load only if the conditions below are met.',
            ],
            bullets: [
              'The same voltage ratio, or a circulating current flows even with no load.',
              'The same polarity, or the two secondaries are short-circuited through each other.',
              'For three-phase units, the same phase sequence and phase shift.',
              'Similar per-unit impedance, so each carries load in proportion to its rating, and a similar X/R ratio.',
            ],
          },
        ],
        example: {
          heading: 'Worked example (the simulator’s default values)',
          steps: [
            '10 kVA, 2200/220 V, 50 Hz, so a = 10. Rated currents: I1 = 10 000/2200 = 4.55 A and I2 = 10 000/220 = 45.5 A.',
            'Open-circuit test on LV: 220 V, 1.5 A, 100 W. pf = 100/330 = 0.303, Ic = 0.455 A, Im = 1.43 A, so Rc = 484 Ω and Xm = 153.9 Ω on the LV side.',
            'Short-circuit test on HV: 110 V, 4.55 A, 180 W. Zeq = 24.2 Ω, Req = 180/4.55² = 8.71 Ω and Xeq = 22.6 Ω on the HV side.',
            'Full load at 0.8 lagging: I·Zeq = 4.55∠−36.9° × (8.71 + j22.58) = 93.3 + j58.3 V, so |V1| = 2294 V and VR = 94/2200 = +4.27 %.',
            'The same load at unity power factor gives +1.91 %; at 0.8 leading it gives −1.24 %.',
            'Efficiency at full load, 0.8 pf: 8000/(8000 + 180 + 100) = 96.62 %. It peaks at x = √(100/180) = 0.745, that is 74.5 % load.',
          ],
        },
        mistakes: [
          'Thinking a transformer steps up power. It raises voltage only by lowering current; the output power is always a little less than the input.',
          'Expecting a transformer to work on DC. A steady flux induces nothing, and only the winding resistance limits the current.',
          'Using the open-circuit test to find winding resistance, or the short-circuit test to find core loss. Each test is set up so that the other loss is negligible.',
          'Assuming regulation is always positive. With a leading load it can be negative.',
        ],
        faq: [
          {
            q: 'Why is a transformer core laminated?',
            a: 'The changing flux induces eddy currents in the steel. Thin insulated sheets break those currents into small loops, and since eddy-current loss grows with the square of the sheet thickness, thin laminations keep the core loss low.',
          },
          {
            q: 'When is a transformer most efficient?',
            a: 'At the load where copper loss equals core loss. Core loss is fixed and copper loss grows with the square of the load, so the efficiency peaks at x = √(Pcore / Pcu,rated) of full load.',
          },
          {
            q: 'Why is the open-circuit test done on the LV side and the short-circuit test on the HV side?',
            a: 'Rated voltage on the LV side is lower and safer to supply, and the no-load current is large enough to measure there. Rated current on the HV side is smaller, and the short-circuit test needs only a few per cent of rated voltage, so a small test supply is enough.',
          },
        ],
      },
      th: {
        nav: 'หม้อแปลงไฟฟ้า',
        h1: 'หม้อแปลงไฟฟ้า: ฟลักซ์ อัตราส่วนจำนวนรอบ การทดสอบ และประสิทธิภาพ',
        lead: 'ผ่าดูภายในหม้อแปลง แล้วดูฟลักซ์ที่เปลี่ยนแปลงพากำลังไฟฟ้าจากขดหนึ่งไปอีกขดหนึ่ง ลากเปลี่ยนจำนวนรอบ ทำการทดสอบมาตรฐานสองแบบ แล้วหาว่าแรงดันตกเท่าไรและประสิทธิภาพสูงสุดอยู่ที่ไหน',
        card: 'ฟลักซ์ในแกนเหล็กแผ่นบาง E = 4.44 f N Φ และอัตราส่วนจำนวนรอบ วงจรสมมูล การทดสอบเปิดวงจรและลัดวงจร การคุมแรงดันและประสิทธิภาพ',
        sections: [
          {
            heading: 'หม้อแปลงทำงานอย่างไร',
            body: [
              'หม้อแปลงไฟฟ้าคือขดลวดสองขดบนแกนเหล็กเดียวกัน โดยไม่มีการต่อทางไฟฟ้าระหว่างกัน กระแสสลับในขดปฐมภูมิ (primary) สร้างฟลักซ์แม่เหล็กสลับในแกน และฟลักซ์นั้นผ่านขดทุติยภูมิ (secondary) ด้วย',
              'ฟลักซ์ที่เปลี่ยนแปลงเหนี่ยวนำแรงดันในทุกรอบที่มันผ่าน ทั้งสองขดใช้ฟลักซ์ร่วมกัน ทุกรอบของทั้งสองขดจึงได้แรงดันเท่ากัน และแรงดันของแต่ละขดเป็นอัตราส่วนตามจำนวนรอบ ไฟตรงให้ฟลักซ์คงที่ ซึ่งไม่เหนี่ยวนำอะไรเลยเมื่อกระแสเข้าสู่สภาวะคงตัว หม้อแปลงจึงต้องใช้ไฟสลับ',
            ],
            formulas: [
              'E = 4.44 · f · N · Φmax',
              'V1/V2 = N1/N2 = a',
              'I1/I2 = N2/N1   (หม้อแปลงในอุดมคติ)',
            ],
          },
          {
            heading: 'แกนเหล็ก: ทำไมต้องเป็นแผ่นบาง',
            body: [
              'ฟลักซ์ที่เปลี่ยนแปลงยังเหนี่ยวนำแรงดันในตัวเหล็กเอง ซึ่งขับกระแสไหลวน (eddy current) ทำให้แกนร้อน การสร้างแกนจากแผ่นเหล็กซิลิคอนบางที่เคลือบฉนวน ทำให้กระแสเหล่านั้นเหลือเป็นวงแคบ ๆ สำหรับแผ่นบาง การสูญเสียจากกระแสไหลวนเพิ่มตามกำลังสองของความหนา',
              'การทำให้เหล็กเป็นแม่เหล็กไปทางหนึ่งแล้วกลับอีกทาง ต้องใช้พลังงานเล็กน้อยทุกรอบ เรียกว่าการสูญเสียฮิสเทอรีซิส (hysteresis loss) มีค่าเท่ากับพื้นที่ของวง B–H ของเหล็ก ทั้งสองอย่างรวมกันคือการสูญเสียในแกน (core loss) ซึ่งเกิดขึ้นตลอดเวลาที่หม้อแปลงรับไฟ ไม่ว่าจะมีโหลดหรือไม่',
            ],
            formulas: ['Pe ∝ t² · f² · Bmax²', 'Ph ∝ f · Bmaxⁿ   (n ≈ 1.6 ถึง 2)'],
          },
          {
            heading: 'วงจรสมมูล',
            body: [
              'หม้อแปลงจริงจำลองได้ด้วยหม้อแปลงในอุดมคติบวกองค์ประกอบสี่ชนิด ความต้านทานขดลวด R1 และ R2 ทำให้เกิดการสูญเสียในทองแดง รีแอกแตนซ์รั่วไหล (leakage reactance) X1 และ X2 แทนฟลักซ์ที่คล้องขดหนึ่งแต่ไม่คล้องอีกขดหนึ่ง และขนานกับแหล่งจ่ายมี Rc แทนการสูญเสียในแกน กับ Xm แทนกระแสที่ใช้สร้างสนามแม่เหล็กในแกน',
              'เพื่อรวมสองขดไว้ในวงจรเดียว จะอ้างอิงด้านหนึ่งไปยังอีกด้านหนึ่ง โดยคูณอิมพีแดนซ์ด้วย a² คูณแรงดันด้วย a และหารกระแสด้วย a สำหรับการคำนวณการคุมแรงดันและประสิทธิภาพ มักย้ายสาขาขนานไปไว้ที่ขั้วแหล่งจ่าย เหลืออิมพีแดนซ์อนุกรมเพียงตัวเดียวคือ Req + jXeq',
            ],
            formulas: [
              "R2' = a² · R2,   X2' = a² · X2",
              "V2' = a · V2,   I2' = I2 / a",
              "Req = R1 + R2',   Xeq = X1 + X2'",
            ],
          },
          {
            heading: 'การทดสอบเปิดวงจรและการทดสอบลัดวงจร',
            body: [
              'การทดสอบเปิดวงจร (open-circuit test) จ่ายแรงดันพิกัดให้ขดหนึ่ง มักเป็นด้านแรงต่ำ โดยปล่อยอีกขดเปิดวงจร แรงดันพิกัดหมายถึงฟลักซ์พิกัดและการสูญเสียในแกนเต็มที่ แต่มีเพียงกระแสขณะไม่มีโหลดเล็กน้อยไหล การสูญเสียในทองแดงจึงน้อยมาก และวัตต์มิเตอร์อ่านได้การสูญเสียในแกน',
              'การทดสอบลัดวงจร (short-circuit test) ลัดวงจรขดหนึ่ง มักเป็นด้านแรงต่ำ แล้วค่อย ๆ เพิ่มแรงดันอีกด้านจนกระแสถึงพิกัด ซึ่งใช้แรงดันเพียงไม่กี่เปอร์เซ็นต์ของพิกัด ฟลักซ์และการสูญเสียในแกนจึงน้อยมาก และวัตต์มิเตอร์อ่านได้การสูญเสียในทองแดงขณะโหลดเต็ม',
            ],
            formulas: [
              'OC:  Rc = V² / P,   Im = √(I² − (P/V)²),   Xm = V / Im',
              'SC:  Zeq = V / I,   Req = P / I²,   Xeq = √(Zeq² − Req²)',
            ],
          },
          {
            heading: 'การคุมแรงดัน',
            body: [
              'กระแสโหลดที่ไหลผ่าน Req และ Xeq ทำให้แรงดันตกภายในหม้อแปลง แรงดันทุติยภูมิจึงเปลี่ยนไประหว่างขณะไม่มีโหลดกับขณะโหลดเต็ม การคุมแรงดัน (voltage regulation) คือการเปลี่ยนแปลงนั้นคิดเป็นเปอร์เซ็นต์ของแรงดันขณะโหลดเต็ม โหลดล้าหลังให้ค่าการคุมแรงดันมากที่สุด ส่วนโหลดนำหน้าอาจทำให้แรงดันตกคร่อม Xeq กลับทำให้แรงดันสูงขึ้น ค่าการคุมแรงดันจึงติดลบได้',
            ],
            formulas: [
              'VR = (V2,ไม่มีโหลด − V2,โหลดเต็ม) / V2,โหลดเต็ม × 100 %',
              'VR ≈ (I·Req·cos θ ± I·Xeq·sin θ) / V   (+ ล้าหลัง, − นำหน้า)',
            ],
          },
          {
            heading: 'ประสิทธิภาพ',
            body: [
              'ประสิทธิภาพคือกำลังออกหารด้วยกำลังเข้า การสูญเสียในแกนคงที่ตลอดเวลาที่หม้อแปลงรับไฟ ส่วนการสูญเสียในทองแดงเพิ่มตามกำลังสองของโหลด ประสิทธิภาพจึงสูงสุดที่โหลดซึ่งการสูญเสียทั้งสองเท่ากัน หม้อแปลงจำหน่ายถูกออกแบบให้ประสิทธิภาพสูงสุดต่ำกว่าโหลดเต็ม เพราะส่วนใหญ่ของวันมีโหลดน้อย',
            ],
            formulas: [
              'η = Pout / (Pout + Pcore + Pcu)',
              'Pcu = x² · Pcu,rated   (x = สัดส่วนของโหลดเต็ม)',
              'ηmax ที่ x = √(Pcore / Pcu,rated)',
            ],
          },
          {
            heading: 'การต่อสามเฟส: Y และ Δ',
            body: [
              'ขดลวดเฟสเดียวสามชุดต่อได้แบบสตาร์ (Y) หรือเดลตา (Δ) แบบสตาร์ แต่ละขดอยู่ระหว่างสายเส้นหนึ่งกับนิวทรัล แรงดันสายจึงเป็น √3 เท่าของแรงดันขด แบบเดลตา แต่ละขดอยู่ระหว่างสายสองเส้น กระแสสายจึงเป็น √3 เท่าของกระแสขด ขดแรงต่ำที่ต่อแบบสตาร์ให้ไฟที่คุ้นเคยในไทย คือ 220 V ระหว่างสายกับนิวทรัล และ 380 V ระหว่างสาย',
            ],
            formulas: [
              'Y:  VL = √3 · Vph,   IL = Iph',
              'Δ:  VL = Vph,   IL = √3 · Iph',
              'S = √3 · VL · IL',
            ],
          },
          {
            heading: 'หม้อแปลงออโต',
            body: [
              'หม้อแปลงออโต (autotransformer) ใช้ขดลวดขดเดียวที่มีจุดแยก แทนขดลวดสองขดที่แยกกัน บางส่วนของขดลวดนำทั้งกระแสเข้าและกระแสออก จึงใช้ทองแดงน้อยกว่า มีขนาดเล็กกว่า เบากว่า และประสิทธิภาพสูงกว่า โดยประหยัดมากที่สุดเมื่ออัตราส่วนแรงดันใกล้ 1 สิ่งที่ต้องแลกคือไม่มีการแยกทางไฟฟ้า ด้านแรงต่ำต่อถึงด้านแรงสูง เมื่อเกิดความผิดพร่องจึงอาจมีแรงดันสูงปรากฏในวงจรแรงต่ำได้',
            ],
            formulas: ['กำลังที่ถ่ายโอนด้วยการเหนี่ยวนำ = S · (1 − VLV / VHV)'],
          },
          {
            heading: 'ขั้วของขดลวดและการขนานหม้อแปลง',
            body: [
              'ขั้วของขดลวดมีเครื่องหมาย มักเป็นจุด เพื่อบอกว่าปลายใดมีแรงดันสูงขึ้นพร้อมกัน ขั้ว (polarity) มีความสำคัญทุกครั้งที่ต่อขดลวดเข้าด้วยกัน หม้อแปลงสองตัวจะขนานกันเพื่อแบ่งโหลดได้ก็ต่อเมื่อเป็นไปตามเงื่อนไขด้านล่าง',
            ],
            bullets: [
              'อัตราส่วนแรงดันเท่ากัน มิฉะนั้นจะมีกระแสไหลวนแม้ไม่มีโหลด',
              'ขั้วตรงกัน มิฉะนั้นขดทุติยภูมิทั้งสองจะลัดวงจรผ่านกันและกัน',
              'สำหรับหม้อแปลงสามเฟส ลำดับเฟสและมุมเลื่อนเฟสต้องเหมือนกัน',
              'อิมพีแดนซ์ต่อหน่วยใกล้เคียงกัน เพื่อให้แต่ละตัวรับโหลดตามสัดส่วนพิกัดของตน และอัตราส่วน X/R ใกล้เคียงกัน',
            ],
          },
        ],
        example: {
          heading: 'ตัวอย่างการคำนวณ (ค่าเริ่มต้นของโปรแกรมจำลอง)',
          steps: [
            '10 kVA, 2200/220 V, 50 Hz ดังนั้น a = 10 กระแสพิกัด: I1 = 10 000/2200 = 4.55 A และ I2 = 10 000/220 = 45.5 A',
            'ทดสอบเปิดวงจรด้านแรงต่ำ: 220 V, 1.5 A, 100 W ได้ pf = 100/330 = 0.303, Ic = 0.455 A, Im = 1.43 A ดังนั้น Rc = 484 Ω และ Xm = 153.9 Ω ด้านแรงต่ำ',
            'ทดสอบลัดวงจรด้านแรงสูง: 110 V, 4.55 A, 180 W ได้ Zeq = 24.2 Ω, Req = 180/4.55² = 8.71 Ω และ Xeq = 22.6 Ω ด้านแรงสูง',
            'โหลดเต็มที่ตัวประกอบกำลัง 0.8 ล้าหลัง: I·Zeq = 4.55∠−36.9° × (8.71 + j22.58) = 93.3 + j58.3 V ดังนั้น |V1| = 2294 V และ VR = 94/2200 = +4.27 %',
            'โหลดเดียวกันที่ตัวประกอบกำลังเป็นหนึ่งได้ +1.91 % และที่ 0.8 นำหน้าได้ −1.24 %',
            'ประสิทธิภาพที่โหลดเต็ม pf 0.8: 8000/(8000 + 180 + 100) = 96.62 % และสูงสุดที่ x = √(100/180) = 0.745 คือโหลด 74.5 %',
          ],
        },
        mistakes: [
          'คิดว่าหม้อแปลงเพิ่มกำลังได้ ที่จริงมันเพิ่มแรงดันได้ด้วยการลดกระแสเท่านั้น กำลังออกน้อยกว่ากำลังเข้าเล็กน้อยเสมอ',
          'คาดว่าหม้อแปลงใช้กับไฟตรงได้ ฟลักซ์คงที่ไม่เหนี่ยวนำอะไรเลย และมีเพียงความต้านทานขดลวดที่จำกัดกระแส',
          'ใช้การทดสอบเปิดวงจรหาความต้านทานขดลวด หรือใช้การทดสอบลัดวงจรหาการสูญเสียในแกน การทดสอบแต่ละแบบจัดให้การสูญเสียอีกชนิดเล็กจนตัดทิ้งได้',
          'คิดว่าค่าการคุมแรงดันเป็นบวกเสมอ เมื่อโหลดนำหน้า ค่านี้อาจติดลบได้',
        ],
        faq: [
          {
            q: 'ทำไมแกนหม้อแปลงต้องเป็นแผ่นบาง?',
            a: 'ฟลักซ์ที่เปลี่ยนแปลงเหนี่ยวนำกระแสไหลวนในเหล็ก แผ่นบางที่เคลือบฉนวนตัดกระแสเหล่านั้นให้เป็นวงเล็ก ๆ และเนื่องจากการสูญเสียจากกระแสไหลวนเพิ่มตามกำลังสองของความหนาแผ่น แผ่นบางจึงทำให้การสูญเสียในแกนต่ำ',
          },
          {
            q: 'หม้อแปลงมีประสิทธิภาพสูงสุดเมื่อใด?',
            a: 'ที่โหลดซึ่งการสูญเสียในทองแดงเท่ากับการสูญเสียในแกน การสูญเสียในแกนคงที่ ส่วนการสูญเสียในทองแดงเพิ่มตามกำลังสองของโหลด ประสิทธิภาพจึงสูงสุดที่ x = √(Pcore / Pcu,rated) ของโหลดเต็ม',
          },
          {
            q: 'ทำไมทดสอบเปิดวงจรที่ด้านแรงต่ำ และทดสอบลัดวงจรที่ด้านแรงสูง?',
            a: 'แรงดันพิกัดด้านแรงต่ำต่ำกว่าและจ่ายได้ปลอดภัยกว่า และกระแสขณะไม่มีโหลดที่ด้านนี้ใหญ่พอจะวัดได้ ส่วนกระแสพิกัดด้านแรงสูงมีค่าน้อยกว่า และการทดสอบลัดวงจรใช้แรงดันเพียงไม่กี่เปอร์เซ็นต์ของพิกัด จึงใช้แหล่งจ่ายทดสอบขนาดเล็กได้',
          },
        ],
      },
    },
  },
  {
    module: 'machines',
    slug: 'induction-motor',
    mode: 'induction',
    seo: {
      title: 'Induction Motor Simulator — Slip, Torque-Speed & Starting',
      description:
        'Interactive three-phase induction motor: build the rotating field, watch slip drive the rotor, and use the torque–speed curve, power flow and starting methods.',
      keywords: [
        'induction motor simulator',
        'how an induction motor works',
        'rotating magnetic field',
        'slip induction motor',
        'torque speed curve',
        'star delta starting',
        'V/f control',
        'มอเตอร์เหนี่ยวนำ',
        'สนามแม่เหล็กหมุน',
        'สลิป',
      ],
      teaches: [
        'Rotating magnetic field',
        'Synchronous speed and slip',
        'Induction motor equivalent circuit',
        'Power flow',
        'Torque–speed characteristic',
        'Starting methods and V/f control',
      ],
    },
    text: {
      en: {
        nav: 'Induction motor',
        h1: 'The induction motor: rotating field, slip and torque',
        lead: 'Build a rotating field from three phases, watch it drag a squirrel-cage rotor round a little slower than itself, and use the torque–speed curve to start, load and control the motor.',
        card: 'The rotating field, synchronous speed and slip, the equivalent circuit and power flow, the torque–speed curve, starting and V/f speed control.',
        sections: [
          {
            heading: 'A rotating field from three phases',
            body: [
              'The stator carries three windings, set 120° apart round the bore. Fed with three-phase currents, which are 120° apart in time, each winding makes a field that pulses along its own axis. Added together, the three pulses make one field of constant strength, 1.5 times one winding’s peak, that turns round the stator. A single phase alone only pulses back and forth.',
              'The field turns at synchronous speed, set only by the supply frequency and the number of poles.',
            ],
            formulas: ['ns = 120 · f / P   (rpm)', '4 poles at 50 Hz: ns = 1500 rpm'],
          },
          {
            heading: 'Slip: why the rotor turns slower than the field',
            body: [
              'The rotor is a cage of bars shorted together at both ends, with no electrical connection to the supply. Because it turns slower than the field, the field sweeps across the bars and induces voltages in them, which drive currents round the cage. Those currents, sitting in the field, feel a force that drags the rotor after the field.',
              'If the rotor reached synchronous speed there would be no relative motion, no induced current and no torque. So the rotor always slips a little behind, and the more load it carries, the more it slips.',
            ],
            formulas: ['s = (ns − n) / ns', 'n = ns · (1 − s)', 'rotor frequency fr = s · f'],
          },
          {
            heading: 'The equivalent circuit: a transformer that turns',
            body: [
              'An induction motor is a transformer whose secondary, the rotor, is short-circuited and free to turn. Referred to the stator, the rotor branch is R2′/s + jX2′. Splitting R2′/s into R2′ and R2′(1 − s)/s separates the real heat in the bars from the mechanical power at the shaft.',
              'The air gap makes the magnetising reactance Xm much smaller than in a transformer, so an induction motor draws a sizeable magnetising current and runs at a lagging power factor even with no load.',
            ],
            formulas: [
              "R2'/s = R2' + R2'·(1 − s)/s",
              "Pag = 3 · I2'² · R2' / s",
              'T = Pag / ωs,   ωs = 2π · ns / 60',
            ],
          },
          {
            heading: 'Power flow',
            body: [
              'Power from the supply first loses stator copper loss. What is left crosses the air gap. Of the air-gap power, the fraction s is lost as heat in the rotor bars and the fraction 1 − s becomes mechanical power. A motor running at high slip therefore wastes much of its power in the rotor.',
            ],
            formulas: [
              'Pag : Prcu : Pconv = 1 : s : (1 − s)',
              'η = Pconv / Pin   (friction and core loss ignored)',
            ],
          },
          {
            heading: 'The torque–speed curve',
            body: [
              'At standstill the motor gives its starting torque. As it speeds up, the torque rises to a maximum, the breakdown or pull-out torque, then falls steeply to zero at synchronous speed. The motor runs where its curve crosses the load’s; a load heavier than the breakdown torque stalls it.',
              'More rotor resistance moves the peak towards standstill without changing its height, so it raises the starting torque but increases the running slip. Torque goes with the square of the supply voltage.',
            ],
            formulas: ["s at Tmax = R2' / √(Rth² + (Xth + X2')²)", 'T ∝ V²'],
          },
          {
            heading: 'Starting',
            body: [
              'Switched straight onto the supply, a motor typically draws five to eight times its running current while starting. To limit it the voltage is reduced, but since torque goes with V², the torque falls faster than the current.',
            ],
            bullets: [
              'Direct on line: full current and full starting torque.',
              'Star-delta (for a motor that runs in delta): each winding gets 1/√3 of its voltage, so the line current and the torque both fall to one third.',
              'Soft starter: at a fraction k of rated voltage, the current is k times and the torque k² times the direct-on-line value.',
            ],
          },
          {
            heading: 'Speed control with V/f',
            body: [
              'Changing the frequency changes the synchronous speed. A variable-frequency drive keeps the voltage in proportion to the frequency (constant V/f), which keeps the flux, and the available torque, roughly constant. Above the base frequency the drive cannot raise the voltage any further, so the flux weakens and the breakdown torque falls roughly as 1/f².',
            ],
            formulas: ['V / f = constant   (below base speed)', 'Tmax ∝ (V / f)²'],
          },
          {
            heading: 'Generating and plugging',
            body: [
              'Driven faster than synchronous speed, the slip is negative and the machine generates, sending real power back to the supply. It still takes reactive power from the supply to magnetise itself, so it cannot generate on its own. With the field turned against the rotation the slip is greater than 1: the machine brakes hard, and the power from both the supply and the shaft heats the rotor.',
            ],
          },
        ],
        example: {
          heading: 'Worked example (the simulator’s default values)',
          steps: [
            '380 V line, star-connected, so 219.4 V per phase; 4 poles at 50 Hz, so ns = 1500 rpm. R1 = 0.5 Ω, X1 = 1 Ω, R2′ = 0.4 Ω, X2′ = 1 Ω, Xm = 35 Ω.',
            'At s = 0.04 the rotor turns at 1500 × 0.96 = 1440 rpm, and the rotor currents alternate at 0.04 × 50 = 2 Hz.',
            'Solving the circuit, with R2′/s = 10 Ω: I1 = 21.36 A at a power factor of 0.903 lagging, and I2′ = 20.0 A.',
            'Pag = 3 × 20.0² × 10 = 12.01 kW. Rotor copper loss = 0.04 × 12.01 = 0.48 kW; mechanical power = 11.53 kW; T = 12 014 / 157.1 = 76.5 N·m.',
            'At standstill (s = 1): I1 = 101.4 A, about 4.7 times the running current, and the starting torque is 74.3 N·m.',
            'Breakdown: 173.3 N·m at s = 0.197, that is at about 1205 rpm. Driven at 1560 rpm (s = −0.04), Pag = −14.41 kW flows back to the supply, while the machine still takes in 7.24 kvar.',
          ],
        },
        mistakes: [
          'Expecting the rotor to reach synchronous speed under load. At zero slip nothing is induced in the rotor, so there is no torque.',
          'Treating slip as a fault. A few per cent of slip is exactly how the motor makes its torque.',
          'Lowering the voltage to start a motor gently without checking the torque. Torque falls with V², so a reduced-voltage start may not turn a heavy load.',
          'Expecting more rotor resistance to raise the breakdown torque. It moves the peak to a higher slip; the peak’s height stays the same.',
        ],
        faq: [
          {
            q: 'What is slip in an induction motor?',
            a: 'The amount by which the rotor turns slower than the rotating field, as a fraction of synchronous speed: s = (ns − n)/ns. It is what makes the field cut the rotor bars and induce the currents that give torque. Full-load slip is usually a few per cent.',
          },
          {
            q: 'Why does star-delta starting cut the torque to one third?',
            a: 'Starting in star gives each winding 1/√3 of the voltage it gets in delta. Torque goes with the square of the voltage, so it falls to (1/√3)² = 1/3, and the line current falls to one third as well.',
          },
          {
            q: 'Can an induction motor work as a generator?',
            a: 'Yes. Driven above synchronous speed the slip turns negative and real power flows back to the supply. But the machine still needs reactive power from the supply to magnetise itself, so it cannot generate without a supply or capacitors.',
          },
        ],
      },
      th: {
        nav: 'มอเตอร์เหนี่ยวนำ',
        h1: 'มอเตอร์เหนี่ยวนำ: สนามแม่เหล็กหมุน สลิป และแรงบิด',
        lead: 'สร้างสนามแม่เหล็กหมุนจากไฟสามเฟส ดูสนามลากโรเตอร์กรงกระรอกให้หมุนตามโดยช้ากว่าตัวมันเล็กน้อย แล้วใช้กราฟแรงบิดเทียบกับความเร็วเพื่อสตาร์ต รับโหลด และควบคุมมอเตอร์',
        card: 'สนามแม่เหล็กหมุน ความเร็วซิงโครนัสและสลิป วงจรสมมูลและการไหลของกำลัง กราฟแรงบิดเทียบกับความเร็ว การสตาร์ต และการควบคุมความเร็วด้วย V/f',
        sections: [
          {
            heading: 'สนามแม่เหล็กหมุนจากไฟสามเฟส',
            body: [
              'สเตเตอร์มีขดลวดสามชุดวางห่างกัน 120° รอบช่องว่างด้านใน เมื่อจ่ายกระแสสามเฟสซึ่งห่างกัน 120° ทางเวลา ขดลวดแต่ละชุดสร้างสนามที่เต้นไปมาตามแกนของตัวเอง เมื่อรวมกัน การเต้นทั้งสามกลายเป็นสนามเดียวที่มีความแรงคงที่ เท่ากับ 1.5 เท่าของค่ายอดของขดเดียว และหมุนรอบสเตเตอร์ ถ้ามีเฟสเดียว สนามจะแค่เต้นไปมา',
              'สนามหมุนด้วยความเร็วซิงโครนัส (synchronous speed) ซึ่งขึ้นกับความถี่แหล่งจ่ายและจำนวนขั้วเท่านั้น',
            ],
            formulas: ['ns = 120 · f / P   (rpm)', '4 ขั้วที่ 50 Hz: ns = 1500 rpm'],
          },
          {
            heading: 'สลิป: ทำไมโรเตอร์หมุนช้ากว่าสนาม',
            body: [
              'โรเตอร์คือกรงของแท่งตัวนำที่ลัดวงจรกันทั้งสองปลาย ไม่มีการต่อทางไฟฟ้ากับแหล่งจ่าย เพราะโรเตอร์หมุนช้ากว่าสนาม สนามจึงกวาดผ่านแท่งตัวนำและเหนี่ยวนำแรงดัน ซึ่งขับกระแสให้ไหลวนในกรง กระแสเหล่านั้นอยู่ในสนามแม่เหล็กจึงเกิดแรงที่ลากโรเตอร์ให้หมุนตามสนาม',
              'ถ้าโรเตอร์หมุนถึงความเร็วซิงโครนัส จะไม่มีการเคลื่อนที่สัมพัทธ์ ไม่มีกระแสเหนี่ยวนำ และไม่มีแรงบิด โรเตอร์จึงหมุนช้ากว่าสนามเล็กน้อยเสมอ เรียกว่าสลิป (slip) และยิ่งรับโหลดมากก็ยิ่งสลิปมาก',
            ],
            formulas: ['s = (ns − n) / ns', 'n = ns · (1 − s)', 'ความถี่ในโรเตอร์ fr = s · f'],
          },
          {
            heading: 'วงจรสมมูล: หม้อแปลงที่หมุนได้',
            body: [
              'มอเตอร์เหนี่ยวนำคือหม้อแปลงที่ขดทุติยภูมิ คือโรเตอร์ ถูกลัดวงจรและหมุนได้อิสระ เมื่ออ้างอิงมายังสเตเตอร์ สาขาโรเตอร์คือ R2′/s + jX2′ การแบ่ง R2′/s เป็น R2′ และ R2′(1 − s)/s แยกความร้อนจริงในแท่งตัวนำออกจากกำลังกลที่เพลา',
              'ช่องอากาศทำให้รีแอกแตนซ์สร้างสนามแม่เหล็ก Xm เล็กกว่าของหม้อแปลงมาก มอเตอร์เหนี่ยวนำจึงดึงกระแสสร้างสนามแม่เหล็กพอสมควร และทำงานที่ตัวประกอบกำลังล้าหลังแม้ไม่มีโหลด',
            ],
            formulas: [
              "R2'/s = R2' + R2'·(1 − s)/s",
              "Pag = 3 · I2'² · R2' / s",
              'T = Pag / ωs,   ωs = 2π · ns / 60',
            ],
          },
          {
            heading: 'การไหลของกำลัง',
            body: [
              'กำลังจากแหล่งจ่ายเสียไปเป็นการสูญเสียในทองแดงของสเตเตอร์ก่อน ที่เหลือผ่านช่องอากาศ ในกำลังที่ผ่านช่องอากาศ ส่วน s สูญเสียเป็นความร้อนในแท่งตัวนำโรเตอร์ และส่วน 1 − s กลายเป็นกำลังกล มอเตอร์ที่ทำงานที่สลิปสูงจึงสิ้นเปลืองกำลังส่วนใหญ่ไปในโรเตอร์',
            ],
            formulas: [
              'Pag : Prcu : Pconv = 1 : s : (1 − s)',
              'η = Pconv / Pin   (ไม่คิดแรงเสียดทานและการสูญเสียในแกน)',
            ],
          },
          {
            heading: 'กราฟแรงบิดเทียบกับความเร็ว',
            body: [
              'ขณะหยุดนิ่ง มอเตอร์ให้แรงบิดสตาร์ต เมื่อเร่งความเร็วขึ้น แรงบิดเพิ่มถึงค่าสูงสุด เรียกว่าแรงบิดเบรกดาวน์หรือแรงบิดพูลเอาต์ (pull-out torque) แล้วลดลงอย่างรวดเร็วจนเป็นศูนย์ที่ความเร็วซิงโครนัส มอเตอร์หมุนอยู่ที่จุดที่กราฟของมันตัดกับกราฟของโหลด และโหลดที่หนักกว่าแรงบิดสูงสุดจะทำให้มอเตอร์หยุดหมุน',
              'การเพิ่มความต้านทานโรเตอร์ย้ายยอดกราฟไปทางหยุดนิ่งโดยไม่เปลี่ยนความสูง จึงเพิ่มแรงบิดสตาร์ต แต่ทำให้สลิปขณะทำงานเพิ่มขึ้น แรงบิดแปรตามกำลังสองของแรงดันแหล่งจ่าย',
            ],
            formulas: ["s ที่ Tmax = R2' / √(Rth² + (Xth + X2')²)", 'T ∝ V²'],
          },
          {
            heading: 'การสตาร์ต',
            body: [
              'เมื่อต่อเข้าแหล่งจ่ายโดยตรง มอเตอร์มักดึงกระแส 5 ถึง 8 เท่าของกระแสขณะทำงานในช่วงสตาร์ต การจำกัดกระแสทำได้โดยลดแรงดัน แต่เพราะแรงบิดแปรตาม V² แรงบิดจึงลดลงเร็วกว่ากระแส',
            ],
            bullets: [
              'ต่อโดยตรง (direct on line): กระแสเต็มและแรงบิดสตาร์ตเต็ม',
              'สตาร์-เดลตา (สำหรับมอเตอร์ที่ทำงานแบบเดลตา): แต่ละขดได้แรงดัน 1/√3 ของปกติ กระแสสายและแรงบิดจึงลดเหลือหนึ่งในสาม',
              'ซอฟต์สตาร์ตเตอร์: ที่แรงดันเป็นสัดส่วน k ของพิกัด กระแสเป็น k เท่า และแรงบิดเป็น k² เท่าของการต่อโดยตรง',
            ],
          },
          {
            heading: 'การควบคุมความเร็วด้วย V/f',
            body: [
              'การเปลี่ยนความถี่เปลี่ยนความเร็วซิงโครนัส อินเวอร์เตอร์ปรับแรงดันให้เป็นสัดส่วนกับความถี่ (V/f คงที่) ซึ่งทำให้ฟลักซ์และแรงบิดที่ใช้ได้เกือบคงที่ เหนือความถี่ฐาน ไดรฟ์เพิ่มแรงดันต่อไม่ได้ ฟลักซ์จึงอ่อนลง และแรงบิดสูงสุดลดลงประมาณตาม 1/f²',
            ],
            formulas: ['V / f = ค่าคงที่   (ต่ำกว่าความเร็วฐาน)', 'Tmax ∝ (V / f)²'],
          },
          {
            heading: 'การทำงานเป็นเครื่องกำเนิดและการเบรกแบบพลักกิง',
            body: [
              'เมื่อถูกขับให้เร็วกว่าความเร็วซิงโครนัส สลิปเป็นลบ และเครื่องทำงานเป็นเครื่องกำเนิด ส่งกำลังจริงกลับสู่แหล่งจ่าย แต่ยังต้องรับกำลังรีแอกทีฟจากแหล่งจ่ายเพื่อสร้างสนามแม่เหล็ก จึงผลิตไฟฟ้าลำพังไม่ได้ เมื่อกลับทิศสนามให้สวนการหมุน สลิปมากกว่า 1 เครื่องจะเบรกอย่างแรง และกำลังทั้งจากแหล่งจ่ายและจากเพลากลายเป็นความร้อนในโรเตอร์',
            ],
          },
        ],
        example: {
          heading: 'ตัวอย่างการคำนวณ (ค่าเริ่มต้นของโปรแกรมจำลอง)',
          steps: [
            '380 V ระหว่างสาย ต่อแบบสตาร์ จึงได้ 219.4 V ต่อเฟส 4 ขั้วที่ 50 Hz จึงได้ ns = 1500 rpm โดย R1 = 0.5 Ω, X1 = 1 Ω, R2′ = 0.4 Ω, X2′ = 1 Ω, Xm = 35 Ω',
            'ที่ s = 0.04 โรเตอร์หมุนที่ 1500 × 0.96 = 1440 rpm และกระแสในโรเตอร์สลับทิศที่ 0.04 × 50 = 2 Hz',
            'แก้วงจรเมื่อ R2′/s = 10 Ω ได้ I1 = 21.36 A ที่ตัวประกอบกำลัง 0.903 ล้าหลัง และ I2′ = 20.0 A',
            'Pag = 3 × 20.0² × 10 = 12.01 kW การสูญเสียในทองแดงโรเตอร์ = 0.04 × 12.01 = 0.48 kW กำลังกล = 11.53 kW และ T = 12 014 / 157.1 = 76.5 N·m',
            'ขณะหยุดนิ่ง (s = 1): I1 = 101.4 A ประมาณ 4.7 เท่าของกระแสขณะทำงาน และแรงบิดสตาร์ต 74.3 N·m',
            'แรงบิดสูงสุด 173.3 N·m ที่ s = 0.197 คือที่ประมาณ 1205 rpm เมื่อถูกขับที่ 1560 rpm (s = −0.04) Pag = −14.41 kW ไหลกลับสู่แหล่งจ่าย ขณะที่เครื่องยังรับ 7.24 kvar เข้ามา',
          ],
        },
        mistakes: [
          'คาดว่าโรเตอร์จะหมุนถึงความเร็วซิงโครนัสขณะมีโหลด ที่สลิปเป็นศูนย์ไม่มีอะไรถูกเหนี่ยวนำในโรเตอร์ จึงไม่มีแรงบิด',
          'มองว่าสลิปคือความผิดปกติ ที่จริงสลิปไม่กี่เปอร์เซ็นต์คือวิธีที่มอเตอร์สร้างแรงบิด',
          'ลดแรงดันเพื่อสตาร์ตมอเตอร์อย่างนุ่มนวลโดยไม่ตรวจแรงบิด แรงบิดลดลงตาม V² การสตาร์ตที่แรงดันต่ำจึงอาจหมุนโหลดหนักไม่ไหว',
          'คาดว่าการเพิ่มความต้านทานโรเตอร์จะเพิ่มแรงบิดสูงสุด ที่จริงมันย้ายยอดไปที่สลิปสูงขึ้น โดยความสูงของยอดเท่าเดิม',
        ],
        faq: [
          {
            q: 'สลิปในมอเตอร์เหนี่ยวนำคืออะไร?',
            a: 'ปริมาณที่โรเตอร์หมุนช้ากว่าสนามแม่เหล็กหมุน คิดเป็นสัดส่วนของความเร็วซิงโครนัส: s = (ns − n)/ns สลิปทำให้สนามตัดผ่านแท่งตัวนำโรเตอร์และเหนี่ยวนำกระแสที่สร้างแรงบิด สลิปที่โหลดเต็มมักอยู่ที่ไม่กี่เปอร์เซ็นต์',
          },
          {
            q: 'ทำไมการสตาร์ตแบบสตาร์-เดลตาจึงลดแรงบิดเหลือหนึ่งในสาม?',
            a: 'การสตาร์ตแบบสตาร์ทำให้แต่ละขดได้แรงดัน 1/√3 ของที่ได้ในแบบเดลตา แรงบิดแปรตามกำลังสองของแรงดัน จึงลดเหลือ (1/√3)² = 1/3 และกระแสสายก็ลดเหลือหนึ่งในสามด้วย',
          },
          {
            q: 'มอเตอร์เหนี่ยวนำทำงานเป็นเครื่องกำเนิดไฟฟ้าได้หรือไม่?',
            a: 'ได้ เมื่อถูกขับให้เร็วกว่าความเร็วซิงโครนัส สลิปเป็นลบ และกำลังจริงไหลกลับสู่แหล่งจ่าย แต่เครื่องยังต้องการกำลังรีแอกทีฟจากแหล่งจ่ายเพื่อสร้างสนามแม่เหล็ก จึงผลิตไฟฟ้าไม่ได้หากไม่มีแหล่งจ่ายหรือตัวเก็บประจุ',
          },
        ],
      },
    },
  },
  {
    module: 'machines',
    slug: 'dc-machine',
    mode: 'dc',
    seo: {
      title: 'DC Machine Simulator — Commutator, Back EMF, Shunt & Series',
      description:
        'Interactive DC machine cutaway: see how the commutator keeps torque one way, use Ea = kΦω and T = kΦIa, and compare shunt, series and compound speed curves.',
      keywords: [
        'DC machine simulator',
        'DC motor how it works',
        'commutator and brushes',
        'back EMF DC motor',
        'shunt motor speed torque',
        'series motor runaway',
        'DC generator',
        'DC motor starter',
        'เครื่องจักรกลไฟฟ้ากระแสตรง',
        'มอเตอร์ไฟฟ้ากระแสตรง',
        'คอมมิวเทเตอร์',
      ],
      teaches: [
        'Force on a current-carrying conductor',
        'Commutation',
        'EMF and torque equations',
        'Shunt, series, separately excited and compound connections',
        'Motor and generator operation',
        'Speed control, starting and armature reaction',
      ],
    },
    text: {
      en: {
        nav: 'DC machine',
        h1: 'The DC machine: commutator, back EMF and speed control',
        lead: 'Open up a DC machine, turn its coil by hand to see what the commutator does, then load it, weaken its field, run it as a generator and start it safely.',
        card: 'Force on a conductor, the commutator, Ea = kΦω and T = kΦIa, shunt, series and compound connections, motor and generator, starting, field weakening and PWM.',
        sections: [
          {
            heading: 'Force on a conductor, and why a commutator',
            body: [
              'A wire carrying current across a magnetic field is pushed sideways with force F = B·I·L. Put a coil on a shaft between two poles and the two sides are pushed opposite ways, so the coil turns.',
              'After half a turn each side is under the other pole. If its current kept the same direction, the force would turn the coil back. The commutator, a ring of copper segments turning with the coil, reverses each coil’s connection to the stationary brushes just as it passes the neutral axis, so the torque always acts the same way. The voltage inside every turning coil is AC; the commutator flips it into DC at the brushes, and many coils spaced round the armature smooth out the ripple.',
            ],
            formulas: ['F = B · I · L'],
          },
          {
            heading: 'Two equations for every DC machine',
            body: [
              'Ea is the EMF made in the armature, k a constant of the machine’s construction, Φ the flux per pole, ω the speed in rad/s and Ia the armature current. The first equation has no Ia in it: the EMF is made by conductors cutting flux, so only speed and flux set it. Armature current changes the terminal voltage through the Ia·Ra drop, not Ea itself.',
              'The same kΦ appears in both. That is why the product Ea·Ia, the electrical power converted, equals T·ω, the mechanical power.',
            ],
            formulas: ['Ea = k · Φ · ω', 'T = k · Φ · Ia', 'Ea · Ia = T · ω'],
          },
          {
            heading: 'Motor and generator',
            body: [
              'The same machine works both ways. As a motor the supply pushes current into the armature against the EMF, which is why Ea is called back EMF. Drive the shaft faster and Ea rises above the terminal voltage, the armature current reverses, and the machine is a generator.',
              'For a shunt machine the field also takes its current from the terminals, so the line current is the armature current plus the field current for a motor, and the armature current is the line current plus the field current for a generator.',
            ],
            formulas: [
              'motor: Ea = VT − Ia · Ra,   IL = Ia + If',
              'generator: Ea = VT + Ia · Ra,   Ia = IL + If',
            ],
          },
          {
            heading: 'Four ways to connect the field',
            body: ['How the field winding is fed decides how speed changes with load.'],
            bullets: [
              'Separately excited: the field has its own supply. Flux is fixed; speed falls a little with load and is set by armature voltage.',
              'Shunt: the field is across the same supply. With a stiff supply it behaves like separate excitation: nearly constant speed.',
              'Series: the field carries the armature current, so flux rises with load. Very high torque at low speed, but the speed soars as the load falls.',
              'Compound: a shunt field plus a few series turns. More droop than a shunt motor, without the series motor’s runaway.',
            ],
          },
          {
            heading: 'Speed control and the two dangers',
            body: [
              'Speed is set by the EMF the armature must make: n ∝ (VT − Ia·Ra)/Φ. Lower the armature voltage (with a chopper, PWM) to run slower; weaken the field to run faster than rated.',
              'Weakening the field is also where the danger lies. If the field circuit breaks, only residual flux is left: a lightly loaded motor races, a loaded one stalls and draws full starting current. A series motor without load has almost no flux at all and runs away, so it is always coupled solidly to its load.',
            ],
            formulas: ['n ∝ (VT − Ia · Ra) / Φ'],
          },
          {
            heading: 'Starting, and armature reaction',
            body: [
              'At the instant of switching on, the armature is still, so Ea = 0 and only the small Ra limits the current. A starter puts resistance in series and removes it in steps as the motor speeds up and its back EMF rises.',
              'The armature current makes its own field across the main field. The resultant is twisted, so the magnetic neutral moves away from the brushes and the coils being commutated still have voltage in them: the brushes spark. Interpoles, narrow poles between the main ones carrying armature current, cancel that field at the brushes.',
            ],
            formulas: ['Ia(start) = VT / (Ra + Rstart)'],
          },
        ],
        example: {
          heading: 'Worked example: a shunt machine at 220 V',
          steps: [
            'A shunt machine on 220 V has Ra = 0.5 Ω and Rf = 110 Ω. As a motor its line current is 50 A at 1000 rpm.',
            'Field current: If = 220 / 110 = 2 A, so Ia = IL − If = 50 − 2 = 48 A.',
            'Back EMF: Ea = 220 − 48 × 0.5 = 196 V.',
            'kΦ = Ea / ω = 196 / (1000 × 2π / 60) = 1.872 V·s/rad, and T = kΦ·Ia = 1.872 × 48 = 89.8 N·m.',
            'Now drive it as a generator delivering 50 A to the 220 V line. The field still takes 2 A, so Ia = IL + If = 52 A and Ea = 220 + 52 × 0.5 = 246 V.',
            'With the same field, it must turn at 1000 × 246 / 196 = 1255 rpm to make that EMF.',
            'Started direct on line: Ia = 220 / 0.5 = 440 A, more than nine times rated. A starter of 1.79 Ω limits it to 220 / 2.29 = 96 A, twice rated.',
          ],
        },
        mistakes: [
          'Putting Ia into the EMF equation. Ea depends only on flux and speed; a larger current lowers the terminal voltage of a generator through Ia·Ra, it does not change Ea at the same speed.',
          'Getting the shunt currents the wrong way round. A motor’s line current feeds both the armature and the field (IL = Ia + If); a generator’s armature feeds both the line and its own field (Ia = IL + If).',
          'Thinking a weaker field slows the motor. Less flux means the armature must turn faster to make the same back EMF.',
          'Running a series motor with no load, or opening a shunt field while running. Both leave little flux, and the speed rises until something fails.',
          'Forgetting the starter. At standstill Ea = 0, so only Ra limits the current.',
        ],
        faq: [
          {
            q: 'Is the voltage inside a DC machine AC or DC?',
            a: 'AC. Every coil that turns in a field makes an alternating voltage. The commutator reconnects each coil as it passes the neutral axis, so the brushes see a voltage that is always the same polarity.',
          },
          {
            q: 'Why is starting current so high?',
            a: 'Because the motor is not turning yet, so it makes no back EMF. The whole supply voltage is across the armature resistance, which is small to keep running losses low.',
          },
          {
            q: 'What is the difference between a DC motor and a DC generator?',
            a: 'Only the direction of power flow. The same machine is a motor when Ea is below the terminal voltage and a generator when it is above; the armature current reverses between the two.',
          },
          {
            q: 'How is a small permanent-magnet DC motor controlled?',
            a: 'It is a separately excited machine with a fixed magnet field. Its speed follows the armature voltage, usually set by a PWM chopper, and its torque follows the current.',
          },
        ],
      },
      th: {
        nav: 'เครื่องจักรกลไฟฟ้ากระแสตรง',
        h1: 'เครื่องจักรกลไฟฟ้ากระแสตรง: คอมมิวเทเตอร์ แรงเคลื่อนไฟฟ้าต้าน และการควบคุมความเร็ว',
        lead: 'เปิดดูภายในเครื่องจักรกลไฟฟ้ากระแสตรง หมุนขดลวดด้วยมือเพื่อดูว่าคอมมิวเทเตอร์ทำอะไร แล้วใส่โหลด ทำให้สนามอ่อนลง ใช้เป็นเครื่องกำเนิด และสตาร์ตอย่างปลอดภัย',
        card: 'แรงที่กระทำกับตัวนำ คอมมิวเทเตอร์ Ea = kΦω และ T = kΦIa การต่อแบบขนาน อนุกรม และผสม มอเตอร์และเครื่องกำเนิด การสตาร์ต การลดสนาม และ PWM',
        sections: [
          {
            heading: 'แรงที่กระทำกับตัวนำ และทำไมต้องมีคอมมิวเทเตอร์',
            body: [
              'ลวดที่มีกระแสไหลผ่านสนามแม่เหล็กจะถูกผลักไปด้านข้างด้วยแรง F = B·I·L ถ้าวางขดลวดบนเพลาระหว่างขั้วสองขั้ว ทั้งสองด้านของขดจะถูกผลักไปคนละทาง ขดจึงหมุน',
              'เมื่อหมุนไปครึ่งรอบ แต่ละด้านจะไปอยู่ใต้อีกขั้วหนึ่ง ถ้ากระแสยังไหลทางเดิม แรงจะดันขดให้หมุนกลับ คอมมิวเทเตอร์ (commutator) ซึ่งเป็นวงแหวนซี่ทองแดงที่หมุนไปกับขด จะสลับการต่อของขดกับแปรงถ่านที่อยู่กับที่พอดีตอนผ่านแกนนิวทรัล แรงบิดจึงไปทางเดียวเสมอ แรงดันในขดที่หมุนเป็นไฟสลับเสมอ คอมมิวเทเตอร์พลิกให้เป็นไฟตรงที่แปรงถ่าน และการมีหลายขดเรียงรอบอาร์เมเจอร์ช่วยให้ริปเปิลน้อยลง',
            ],
            formulas: ['F = B · I · L'],
          },
          {
            heading: 'สองสมการสำหรับเครื่องจักรกลไฟฟ้ากระแสตรงทุกเครื่อง',
            body: [
              'Ea คือแรงเคลื่อนไฟฟ้าที่เกิดในอาร์เมเจอร์ k เป็นค่าคงที่ตามโครงสร้างเครื่อง Φ คือฟลักซ์ต่อขั้ว ω คือความเร็วในหน่วย rad/s และ Ia คือกระแสอาร์เมเจอร์ สมการแรกไม่มี Ia เพราะแรงเคลื่อนไฟฟ้าเกิดจากตัวนำตัดฟลักซ์ มีเพียงความเร็วและฟลักซ์ที่กำหนด กระแสอาร์เมเจอร์เปลี่ยนแรงดันที่ขั้วผ่านแรงดันตก Ia·Ra ไม่ได้เปลี่ยน Ea',
              'kΦ ตัวเดียวกันอยู่ในทั้งสองสมการ ผลคูณ Ea·Ia ซึ่งเป็นกำลังไฟฟ้าที่ถูกแปลง จึงเท่ากับ T·ω ซึ่งเป็นกำลังกล',
            ],
            formulas: ['Ea = k · Φ · ω', 'T = k · Φ · Ia', 'Ea · Ia = T · ω'],
          },
          {
            heading: 'มอเตอร์และเครื่องกำเนิด',
            body: [
              'เครื่องเดียวกันทำงานได้ทั้งสองแบบ เมื่อเป็นมอเตอร์ แหล่งจ่ายดันกระแสเข้าอาร์เมเจอร์สวนกับแรงเคลื่อนไฟฟ้า Ea จึงเรียกว่าแรงเคลื่อนไฟฟ้าต้าน (back EMF) ถ้าขับเพลาให้เร็วขึ้นจน Ea สูงกว่าแรงดันที่ขั้ว กระแสอาร์เมเจอร์จะกลับทิศ และเครื่องกลายเป็นเครื่องกำเนิด',
              'สำหรับเครื่องแบบขนาน ขดลวดสนามก็รับกระแสจากขั้วด้วย เมื่อเป็นมอเตอร์ กระแสสายจึงเท่ากับกระแสอาร์เมเจอร์บวกกระแสสนาม เมื่อเป็นเครื่องกำเนิด กระแสอาร์เมเจอร์เท่ากับกระแสสายบวกกระแสสนาม',
            ],
            formulas: [
              'มอเตอร์: Ea = VT − Ia · Ra,   IL = Ia + If',
              'เครื่องกำเนิด: Ea = VT + Ia · Ra,   Ia = IL + If',
            ],
          },
          {
            heading: 'การต่อขดลวดสนามสี่แบบ',
            body: ['วิธีป้อนกระแสให้ขดลวดสนามเป็นตัวกำหนดว่าความเร็วจะเปลี่ยนตามโหลดอย่างไร'],
            bullets: [
              'กระตุ้นแยก (separately excited): ขดลวดสนามมีแหล่งจ่ายของตัวเอง ฟลักซ์คงที่ ความเร็วลดลงเล็กน้อยเมื่อมีโหลด และตั้งได้ด้วยแรงดันอาร์เมเจอร์',
              'แบบขนาน (shunt): ขดลวดสนามต่อคร่อมแหล่งจ่ายเดียวกัน ถ้าแหล่งจ่ายแรงดันคงที่ จะทำงานเหมือนกระตุ้นแยก ความเร็วเกือบคงที่',
              'แบบอนุกรม (series): ขดลวดสนามมีกระแสอาร์เมเจอร์ไหลผ่าน ฟลักซ์จึงเพิ่มตามโหลด แรงบิดสูงมากที่ความเร็วต่ำ แต่ความเร็วพุ่งขึ้นเมื่อโหลดลดลง',
              'แบบผสม (compound): ขดลวดสนามแบบขนานรวมกับขดอนุกรมไม่กี่รอบ ความเร็วตกมากกว่ามอเตอร์แบบขนาน แต่ไม่หมุนเร็วเกินควบคุมอย่างมอเตอร์อนุกรม',
            ],
          },
          {
            heading: 'การควบคุมความเร็วและอันตรายสองประการ',
            body: [
              'ความเร็วถูกกำหนดโดยแรงเคลื่อนไฟฟ้าที่อาร์เมเจอร์ต้องสร้าง: n ∝ (VT − Ia·Ra)/Φ ลดแรงดันอาร์เมเจอร์ (ด้วยช็อปเปอร์ หรือ PWM) เพื่อให้หมุนช้าลง ลดสนามเพื่อให้หมุนเร็วกว่าพิกัด',
              'การลดสนามก็เป็นจุดที่อันตรายเช่นกัน ถ้าวงจรสนามขาด จะเหลือเพียงฟลักซ์ตกค้าง มอเตอร์ที่โหลดเบาจะเร่งเร็วจนอันตราย มอเตอร์ที่โหลดหนักจะหยุดหมุนและดึงกระแสเท่ากระแสสตาร์ต มอเตอร์อนุกรมที่ไม่มีโหลดแทบไม่มีฟลักซ์เลยและจะหมุนเร็วเกินควบคุม จึงต้องต่อกับโหลดอย่างแน่นหนาเสมอ',
            ],
            formulas: ['n ∝ (VT − Ia · Ra) / Φ'],
          },
          {
            heading: 'การสตาร์ต และปฏิกิริยาอาร์เมเจอร์',
            body: [
              'ขณะเริ่มจ่ายไฟ อาร์เมเจอร์ยังไม่หมุน Ea = 0 มีเพียง Ra ซึ่งมีค่าน้อยที่จำกัดกระแส ชุดสตาร์ตจึงใส่ความต้านทานอนุกรมไว้ แล้วตัดออกทีละขั้นเมื่อมอเตอร์เร็วขึ้นและแรงเคลื่อนไฟฟ้าต้านเพิ่มขึ้น',
              'กระแสอาร์เมเจอร์สร้างสนามของตัวเองตั้งฉากกับสนามหลัก สนามลัพธ์จึงบิดไป นิวทรัลทางแม่เหล็กเลื่อนออกจากแปรงถ่าน ขดที่กำลังถูกสลับยังมีแรงดันอยู่ แปรงถ่านจึงเกิดประกายไฟ เรียกว่าปฏิกิริยาอาร์เมเจอร์ (armature reaction) ขั้วแทรก (interpole) ซึ่งเป็นขั้วแคบระหว่างขั้วหลักที่มีกระแสอาร์เมเจอร์ไหลผ่าน จะหักล้างสนามนี้ตรงแปรงถ่าน',
            ],
            formulas: ['Ia(สตาร์ต) = VT / (Ra + Rสตาร์ต)'],
          },
        ],
        example: {
          heading: 'ตัวอย่างการคำนวณ: เครื่องแบบขนานที่ 220 V',
          steps: [
            'เครื่องแบบขนานต่อกับ 220 V มี Ra = 0.5 Ω และ Rf = 110 Ω เมื่อเป็นมอเตอร์ กระแสสายเท่ากับ 50 A ที่ 1000 rpm',
            'กระแสสนาม: If = 220 / 110 = 2 A ดังนั้น Ia = IL − If = 50 − 2 = 48 A',
            'แรงเคลื่อนไฟฟ้าต้าน: Ea = 220 − 48 × 0.5 = 196 V',
            'kΦ = Ea / ω = 196 / (1000 × 2π / 60) = 1.872 V·s/rad และ T = kΦ·Ia = 1.872 × 48 = 89.8 N·m',
            'ต่อมาขับเป็นเครื่องกำเนิดจ่าย 50 A เข้าสาย 220 V ขดลวดสนามยังรับ 2 A ดังนั้น Ia = IL + If = 52 A และ Ea = 220 + 52 × 0.5 = 246 V',
            'ด้วยสนามเท่าเดิม ต้องหมุนที่ 1000 × 246 / 196 = 1255 rpm จึงได้แรงเคลื่อนไฟฟ้านี้',
            'ถ้าสตาร์ตตรง: Ia = 220 / 0.5 = 440 A มากกว่าเก้าเท่าของพิกัด ชุดสตาร์ต 1.79 Ω จำกัดไว้ที่ 220 / 2.29 = 96 A คือสองเท่าของพิกัด',
          ],
        },
        mistakes: [
          'ใส่ Ia ในสมการแรงเคลื่อนไฟฟ้า Ea ขึ้นกับฟลักซ์และความเร็วเท่านั้น กระแสที่มากขึ้นลดแรงดันที่ขั้วของเครื่องกำเนิดผ่าน Ia·Ra แต่ไม่ได้เปลี่ยน Ea ที่ความเร็วเดิม',
          'สลับกระแสของเครื่องแบบขนาน กระแสสายของมอเตอร์ป้อนทั้งอาร์เมเจอร์และขดลวดสนาม (IL = Ia + If) ส่วนอาร์เมเจอร์ของเครื่องกำเนิดป้อนทั้งสายไฟและขดลวดสนามของตัวเอง (Ia = IL + If)',
          'คิดว่าสนามอ่อนลงแล้วมอเตอร์จะช้าลง ฟลักซ์น้อยลงหมายความว่าอาร์เมเจอร์ต้องหมุนเร็วขึ้นจึงจะได้แรงเคลื่อนไฟฟ้าต้านเท่าเดิม',
          'เดินมอเตอร์อนุกรมโดยไม่มีโหลด หรือตัดขดลวดสนามแบบขนานขณะหมุน ทั้งสองกรณีเหลือฟลักซ์น้อย ความเร็วจะเพิ่มจนมีอะไรพัง',
          'ลืมชุดสตาร์ต ขณะหยุดนิ่ง Ea = 0 มีเพียง Ra จำกัดกระแส',
        ],
        faq: [
          {
            q: 'แรงดันภายในเครื่องจักรกลไฟฟ้ากระแสตรงเป็นไฟสลับหรือไฟตรง',
            a: 'ไฟสลับ ทุกขดที่หมุนในสนามสร้างแรงดันสลับ คอมมิวเทเตอร์ต่อแต่ละขดใหม่เมื่อผ่านแกนนิวทรัล แปรงถ่านจึงเห็นแรงดันขั้วเดียวเสมอ',
          },
          {
            q: 'ทำไมกระแสตอนสตาร์ตจึงสูงมาก',
            a: 'เพราะมอเตอร์ยังไม่หมุน จึงไม่มีแรงเคลื่อนไฟฟ้าต้าน แรงดันทั้งหมดของแหล่งจ่ายตกคร่อมความต้านทานอาร์เมเจอร์ ซึ่งออกแบบให้มีค่าน้อยเพื่อลดการสูญเสียขณะเดินเครื่อง',
          },
          {
            q: 'มอเตอร์ไฟตรงกับเครื่องกำเนิดไฟตรงต่างกันอย่างไร',
            a: 'ต่างกันแค่ทิศของกำลังไฟฟ้า เครื่องเดียวกันเป็นมอเตอร์เมื่อ Ea ต่ำกว่าแรงดันที่ขั้ว และเป็นเครื่องกำเนิดเมื่อ Ea สูงกว่า กระแสอาร์เมเจอร์กลับทิศระหว่างสองกรณีนี้',
          },
          {
            q: 'มอเตอร์ไฟตรงแม่เหล็กถาวรขนาดเล็กควบคุมอย่างไร',
            a: 'มันคือเครื่องกระตุ้นแยกที่มีสนามแม่เหล็กคงที่ ความเร็วแปรตามแรงดันอาร์เมเจอร์ ซึ่งมักตั้งด้วยช็อปเปอร์ PWM ส่วนแรงบิดแปรตามกระแส',
          },
        ],
      },
    },
  },
  {
    module: 'machines',
    slug: 'stepper-motor',
    mode: 'stepper',
    seo: {
      title: 'Stepper Motor Simulator — Steps, Holding & Pull-out Torque',
      description:
        'Interactive two-phase stepping motor: watch the rotor follow wave, full and half-step drive, see why it holds, and find how fast it can step under load.',
      keywords: [
        'stepper motor simulator',
        'how a stepper motor works',
        'full step half step',
        'step angle',
        'holding torque',
        'pull-out torque curve',
        'stepper losing steps',
        'สเต็ปปิ้งมอเตอร์',
        'มอเตอร์สเต็ป',
        'มุมสเต็ป',
      ],
      teaches: [
        'Stepping motor construction',
        'Drive sequences: wave, full step, half step',
        'Step angle and detent',
        'Torque–angle curve and holding torque',
        'Winding time constant',
        'Pull-out torque and open-loop control',
      ],
    },
    text: {
      en: {
        nav: 'Stepping motor',
        h1: 'The stepping motor: steps, holding torque and pull-out',
        lead: 'Step a two-phase stepping motor one pulse at a time, twist its rotor by hand to feel the holding torque, and find how fast it can go before it loses steps.',
        card: 'Wave, full and half-step drive, step angle, the torque–angle curve and holding torque, the winding time constant, and the pull-out torque curve.',
        sections: [
          {
            heading: 'How a stepping motor moves',
            body: [
              'The stator has poles wound as two phases, A and B. The rotor is a permanent magnet with N and S poles round its rim. Switch a phase on and its poles become electromagnets; the nearest opposite rotor poles are pulled into line with them and held there.',
              'A driver switches the phases on, off or reversed in a fixed sequence. Each new state moves the stator field on by a quarter of a magnetic cycle, and the rotor follows by one step. Read the sequence backwards and the motor turns the other way.',
            ],
            formulas: ['full step: A+B+ → A−B+ → A−B− → A+B−'],
          },
          {
            heading: 'Step angle',
            body: [
              'A rotor with Nr pole pairs moves a quarter of a pole pair per full step, so there are 4·Nr full steps per revolution. More rotor poles give smaller steps. Half step puts a one-phase state between each pair of two-phase states, doubling the number of positions.',
              'The speed follows the step rate exactly, as long as the motor keeps step.',
            ],
            formulas: ['θstep = 360° / (4 · Nr)', 'n = 60 · f_step / steps per rev   (rpm)'],
          },
          {
            heading: 'The torque–angle curve',
            body: [
              'Turn the rotor away from its resting place, the detent, and the energised poles pull it back. The pull grows with the angle, peaks one full step away, and reverses beyond two. The peak is the holding torque.',
              'A load does not stop the motor: the rotor sits behind its detent until the pull back matches the load. If the load exceeds the holding torque, nothing can hold the rotor.',
            ],
            formulas: ['T = −Th · sin(Nr · θe)', 'lag = asin(TL / Th) / Nr'],
          },
          {
            heading: 'Why torque falls with speed',
            body: [
              'Each phase is a resistance R and an inductance L. Switched on, its current rises towards V/R with time constant τ = L/R. At a low step rate it gets there; at a high step rate the phase is switched off before the current has built up, so the torque falls. Back EMF, rising with speed, takes more away still.',
              'Drivers fight this with a higher supply voltage and electronic current limiting, a chopper drive, so the current rises faster.',
            ],
            formulas: ['i(t) = (V/R) · (1 − e^(−t/τ)),   τ = L/R'],
          },
          {
            heading: 'Pull-out torque and open-loop control',
            body: [
              'The pull-out curve gives the most load the motor can carry at each step rate without losing steps. A stepping motor has no position sensor: its position is known by counting pulses. That works only while the operating point stays under the pull-out curve, with a margin, and the step rate is ramped up gently.',
            ],
            bullets: [
              'Wave drive: one phase on at a time, simple, but only 1/√2 of the holding torque.',
              'Full step: two phases on, full holding torque.',
              'Half step: alternates one and two phases, twice the positions, uneven torque.',
            ],
          },
        ],
        example: {
          heading: 'Worked example: a 20-step motor',
          steps: [
            'A two-phase motor has a rotor with 5 pole pairs. Full steps per revolution: 4 × 5 = 20, so θstep = 360° / 20 = 18°.',
            'Driven at 200 full steps per second it turns at 60 × 200 / 20 = 600 rpm. Half step at the same pulse rate gives 40 positions per revolution and 300 rpm.',
            'Its holding torque is 60 mN·m. With a 30 mN·m load at low speed, sin(5θ) = 30/60 = 0.5, so 5θ = 30° and the rotor sits 6° behind its detent.',
            'Each phase has R = 10 Ω and L = 20 mH, so τ = 2 ms. At 1000 steps per second each phase is on for 2 ms, one time constant: its mean current is only about 37 % of full, and the pull-out torque about 22 mN·m.',
            'That is below the 30 mN·m load, so at 1000 steps per second the motor loses steps. Below about 600 steps per second it keeps step.',
          ],
        },
        mistakes: [
          'Thinking a stepping motor knows where it is. It has no sensor; a lost step goes unnoticed and is never corrected.',
          'Rating it by holding torque alone. The torque available falls steeply with step rate; use the pull-out curve.',
          'Jumping straight to a high step rate. The rotor cannot accelerate instantly; ramp the rate up.',
          'Confusing steps per revolution with positions per revolution. Half step doubles the positions without changing the motor.',
        ],
        faq: [
          {
            q: 'What is holding torque?',
            a: 'The most torque the motor can resist while standing still with its phases energised: the peak of the torque–angle curve.',
          },
          {
            q: 'Why does a stepping motor lose steps at high speed?',
            a: 'Its windings are inductive, so at a high step rate the current does not have time to rise before the phase is switched off. Less current means less torque, and once the load needs more than the motor can pull, the field moves on without the rotor.',
          },
          {
            q: 'Is half step better than full step?',
            a: 'It gives twice the positions and smoother running, at the cost of a torque that alternates between the one-phase and two-phase values. Microstepping drivers carry the idea further.',
          },
        ],
      },
      th: {
        nav: 'สเต็ปปิ้งมอเตอร์',
        h1: 'สเต็ปปิ้งมอเตอร์: สเต็ป แรงบิดยึด และแรงบิดพูลเอาต์',
        lead: 'ขับสเต็ปปิ้งมอเตอร์สองเฟสทีละพัลส์ บิดโรเตอร์ด้วยมือเพื่อสัมผัสแรงบิดยึด แล้วหาว่ามันก้าวได้เร็วแค่ไหนก่อนจะหลุดสเต็ป',
        card: 'การขับแบบเวฟ ฟูลสเต็ป และฮาล์ฟสเต็ป มุมสเต็ป กราฟแรงบิด–มุม และแรงบิดยึด ค่าคงตัวเวลาของขดลวด และกราฟแรงบิดพูลเอาต์',
        sections: [
          {
            heading: 'สเต็ปปิ้งมอเตอร์เคลื่อนที่อย่างไร',
            body: [
              'สเตเตอร์มีขั้วที่พันเป็นสองเฟสคือ A และ B ส่วนโรเตอร์เป็นแม่เหล็กถาวรที่มีขั้ว N และ S รอบขอบ เมื่อเปิดเฟสหนึ่ง ขั้วของมันจะเป็นแม่เหล็กไฟฟ้า ขั้วตรงข้ามของโรเตอร์ที่อยู่ใกล้ที่สุดจะถูกดึงมาเรียงตรงและถูกยึดไว้',
              'ไดรเวอร์ (driver) เปิด ปิด หรือกลับทิศกระแสของแต่ละเฟสตามลำดับที่กำหนด แต่ละสถานะใหม่หมุนสนามสเตเตอร์ไปหนึ่งในสี่ของรอบแม่เหล็ก และโรเตอร์ตามไปหนึ่งสเต็ป ถ้าอ่านลำดับย้อนหลัง มอเตอร์จะหมุนกลับทาง',
            ],
            formulas: ['ฟูลสเต็ป: A+B+ → A−B+ → A−B− → A+B−'],
          },
          {
            heading: 'มุมสเต็ป',
            body: [
              'โรเตอร์ที่มี Nr คู่ขั้วจะขยับหนึ่งในสี่ของคู่ขั้วต่อหนึ่งฟูลสเต็ป จึงมี 4·Nr ฟูลสเต็ปต่อรอบ ยิ่งโรเตอร์มีขั้วมาก สเต็ปยิ่งเล็ก ฮาล์ฟสเต็ปแทรกสถานะเฟสเดียวระหว่างสถานะสองเฟส จำนวนตำแหน่งจึงเพิ่มเป็นสองเท่า',
              'ความเร็วแปรตามอัตราสเต็ปพอดี ตราบใดที่มอเตอร์ยังก้าวตามได้',
            ],
            formulas: ['θstep = 360° / (4 · Nr)', 'n = 60 · f_step / สเต็ปต่อรอบ   (rpm)'],
          },
          {
            heading: 'กราฟแรงบิด–มุม',
            body: [
              'หมุนโรเตอร์ออกจากตำแหน่งพักหรือดีเทนต์ (detent) ขั้วที่มีกระแสจะดึงกลับ แรงดึงเพิ่มตามมุม สูงสุดที่ระยะหนึ่งฟูลสเต็ป และกลับทิศเมื่อเกินสองฟูลสเต็ป ค่าสูงสุดนี้คือแรงบิดยึด (holding torque)',
              'โหลดไม่ได้หยุดมอเตอร์ โรเตอร์จะพักอยู่หลังดีเทนต์จนแรงดึงกลับเท่ากับโหลด ถ้าโหลดเกินแรงบิดยึด ไม่มีอะไรยึดโรเตอร์ไว้ได้',
            ],
            formulas: ['T = −Th · sin(Nr · θe)', 'มุมตามหลัง = asin(TL / Th) / Nr'],
          },
          {
            heading: 'ทำไมแรงบิดลดลงตามความเร็ว',
            body: [
              'แต่ละเฟสคือความต้านทาน R และความเหนี่ยวนำ L เมื่อเปิดเฟส กระแสค่อย ๆ เพิ่มเข้าหา V/R ด้วยค่าคงตัวเวลา τ = L/R ที่อัตราสเต็ปต่ำกระแสขึ้นถึง ที่อัตราสเต็ปสูงเฟสถูกปิดก่อนกระแสจะขึ้นถึง แรงบิดจึงลดลง แรงเคลื่อนไฟฟ้าต้านซึ่งเพิ่มตามความเร็วยังลดแรงบิดลงอีก',
              'ไดรเวอร์แก้ด้วยการใช้แรงดันจ่ายสูงขึ้นและจำกัดกระแสด้วยอิเล็กทรอนิกส์ หรือช็อปเปอร์ไดรฟ์ (chopper drive) กระแสจึงขึ้นเร็วขึ้น',
            ],
            formulas: ['i(t) = (V/R) · (1 − e^(−t/τ)),   τ = L/R'],
          },
          {
            heading: 'แรงบิดพูลเอาต์และการควบคุมแบบวงเปิด',
            body: [
              'กราฟพูลเอาต์ (pull-out curve) บอกโหลดสูงสุดที่มอเตอร์รับได้ที่แต่ละอัตราสเต็ปโดยไม่หลุดสเต็ป สเต็ปปิ้งมอเตอร์ไม่มีเซนเซอร์ตำแหน่ง ตำแหน่งรู้ได้จากการนับพัลส์ วิธีนี้ใช้ได้เฉพาะเมื่อจุดทำงานอยู่ใต้กราฟพูลเอาต์โดยเผื่อระยะไว้ และค่อย ๆ เร่งอัตราสเต็ปขึ้น',
            ],
            bullets: [
              'เวฟ (wave drive): เปิดทีละเฟส ง่าย แต่ได้แรงบิดยึดเพียง 1/√2',
              'ฟูลสเต็ป (full step): เปิดสองเฟส ได้แรงบิดยึดเต็มที่',
              'ฮาล์ฟสเต็ป (half step): สลับหนึ่งเฟสกับสองเฟส ได้ตำแหน่งสองเท่า แต่แรงบิดไม่สม่ำเสมอ',
            ],
          },
        ],
        example: {
          heading: 'ตัวอย่างการคำนวณ: มอเตอร์ 20 สเต็ป',
          steps: [
            'มอเตอร์สองเฟสมีโรเตอร์ 5 คู่ขั้ว ฟูลสเต็ปต่อรอบ: 4 × 5 = 20 ดังนั้น θstep = 360° / 20 = 18°',
            'ขับที่ 200 ฟูลสเต็ปต่อวินาที มันหมุนที่ 60 × 200 / 20 = 600 rpm ถ้าเป็นฮาล์ฟสเต็ปที่อัตราพัลส์เดียวกัน จะได้ 40 ตำแหน่งต่อรอบและ 300 rpm',
            'แรงบิดยึดคือ 60 mN·m เมื่อโหลด 30 mN·m ที่ความเร็วต่ำ sin(5θ) = 30/60 = 0.5 ดังนั้น 5θ = 30° และโรเตอร์พักอยู่หลังดีเทนต์ 6°',
            'แต่ละเฟสมี R = 10 Ω และ L = 20 mH ดังนั้น τ = 2 ms ที่ 1000 สเต็ปต่อวินาที แต่ละเฟสเปิด 2 ms เท่ากับหนึ่งค่าคงตัวเวลา กระแสเฉลี่ยจึงได้เพียงราว 37 % ของกระแสเต็ม และแรงบิดพูลเอาต์ราว 22 mN·m',
            'ค่านี้ต่ำกว่าโหลด 30 mN·m ที่ 1000 สเต็ปต่อวินาทีมอเตอร์จึงหลุดสเต็ป ต่ำกว่าราว 600 สเต็ปต่อวินาทีมันก้าวตามได้',
          ],
        },
        mistakes: [
          'คิดว่าสเต็ปปิ้งมอเตอร์รู้ตำแหน่งของตัวเอง มันไม่มีเซนเซอร์ สเต็ปที่หลุดไปจะไม่มีใครรู้และไม่มีวันถูกแก้',
          'เลือกมอเตอร์จากแรงบิดยึดอย่างเดียว แรงบิดที่ใช้ได้ลดลงอย่างมากตามอัตราสเต็ป ให้ใช้กราฟพูลเอาต์',
          'กระโดดไปที่อัตราสเต็ปสูงทันที โรเตอร์เร่งทันทีไม่ได้ ต้องค่อย ๆ เพิ่มอัตรา',
          'สับสนระหว่างสเต็ปต่อรอบกับตำแหน่งต่อรอบ ฮาล์ฟสเต็ปเพิ่มตำแหน่งเป็นสองเท่าโดยไม่ได้เปลี่ยนตัวมอเตอร์',
        ],
        faq: [
          {
            q: 'แรงบิดยึดคืออะไร',
            a: 'แรงบิดสูงสุดที่มอเตอร์ต้านได้ขณะหยุดนิ่งโดยที่เฟสยังมีกระแส คือค่าสูงสุดของกราฟแรงบิด–มุม',
          },
          {
            q: 'ทำไมสเต็ปปิ้งมอเตอร์หลุดสเต็ปที่ความเร็วสูง',
            a: 'ขดลวดมีความเหนี่ยวนำ ที่อัตราสเต็ปสูงกระแสจึงขึ้นไม่ทันก่อนเฟสถูกปิด กระแสน้อยแรงบิดก็น้อย เมื่อโหลดต้องการมากกว่าที่มอเตอร์ดึงได้ สนามจะหมุนต่อไปโดยไม่มีโรเตอร์',
          },
          {
            q: 'ฮาล์ฟสเต็ปดีกว่าฟูลสเต็ปหรือไม่',
            a: 'ได้ตำแหน่งสองเท่าและหมุนเรียบกว่า แลกกับแรงบิดที่สลับระหว่างค่าของหนึ่งเฟสกับสองเฟส ไดรเวอร์แบบไมโครสเต็ป (microstepping) ต่อยอดแนวคิดนี้ไปอีก',
          },
        ],
      },
    },
  },
  {
    module: 'machines',
    slug: 'synchronous-machine',
    mode: 'synchronous',
    seo: {
      title: 'Synchronous Machine Simulator — Load Angle & V-Curves',
      description:
        'Interactive synchronous generator and motor: watch the DC rotor lock to the rotating field, drag the phasor diagram, read the V-curves and synchronise to the grid.',
      keywords: [
        'synchronous machine simulator',
        'synchronous generator',
        'synchronous motor',
        'load angle power angle curve',
        'synchronous machine phasor diagram',
        'V-curves excitation',
        'synchronising to the grid',
        'dark lamp method',
        'เครื่องกำเนิดไฟฟ้าซิงโครนัส',
        'มอเตอร์ซิงโครนัส',
        'มุมโหลด',
        'การขนานเครื่องกำเนิดไฟฟ้า',
      ],
      teaches: [
        'Synchronous machine construction: DC field, slip rings',
        'Synchronous speed and the locked rotor',
        'Power–angle curve and loss of synchronism',
        'Salient poles and reluctance power',
        'Equivalent circuit and phasor diagram, E = V + jXs·I',
        'Excitation, reactive power and V-curves',
        'Synchronising to the grid with lamps',
      ],
    },
    text: {
      en: {
        nav: 'Synchronous machine',
        h1: 'The synchronous machine: load angle, excitation and the grid',
        lead: 'Lock a DC-excited rotor to a rotating field, stretch the magnetic spring between them, drag the phasor diagram, and close the breaker to put a generator on the grid.',
        card: 'The locked rotor and slip rings, the power–angle curve and pull-out, salient poles, E = V + jXs·I, excitation and V-curves, and synchronising with lamps.',
        sections: [
          {
            heading: 'How a synchronous machine is built',
            body: [
              'The stator is the same as an induction motor’s: a laminated core with a three-phase winding, the armature. Its currents make a field that turns at synchronous speed. The rotor is an electromagnet fed with direct current through two slip rings, so its poles are fixed on the iron.',
              'The rotor’s poles lock to the stator’s rotating field, so the machine turns at exactly synchronous speed whatever the load, with no slip. Fast turbo-generators use a round (cylindrical) rotor with two or four poles; slow hydro generators use many salient poles.',
            ],
            formulas: ['ns = 120 · f / P   (rpm; f in Hz, P = number of poles)'],
          },
          {
            heading: 'The load angle and the power–angle curve',
            body: [
              'The stator and rotor fields pull on each other like a spring. As a generator, the turbine pushes the rotor ahead of the stator field by the load angle δ; as a motor, the load holds it behind. The power carried rises with sin δ.',
              'The pull is strongest at δ = 90°. Beyond it no steady angle can carry the power, so the rotor slips poles and the machine loses synchronism. The peak, E·V/Xs, is the steady-state stability limit; a stronger field raises it.',
            ],
            formulas: ['P = (E · V / Xs) · sin δ', 'Pmax = E · V / Xs   (at δ = 90°)'],
          },
          {
            heading: 'Salient poles and reluctance power',
            body: [
              'Under a salient pole the air gap is narrow; between poles it is wide. The reactance along the poles, Xd, is larger than across them, Xq. The rotor would line up with the stator field even with no field current, which adds a reluctance term in sin 2δ.',
            ],
            formulas: ['P = (E·V / Xd)·sin δ + (V² / 2)·(1/Xq − 1/Xd)·sin 2δ'],
          },
          {
            heading: 'Equivalent circuit and phasor diagram',
            body: [
              'Per phase, the machine is the EMF E behind the synchronous reactance Xs and a small resistance Ra. Xs lumps together the winding’s leakage and armature reaction, the effect of the stator current’s own field.',
              'For a generator with the current I flowing out, E = V + I·(Ra + jXs). On the grid V is fixed, so the field current sets the length of E and the shaft power sets its angle.',
            ],
            formulas: ['E = V + I · (Ra + jXs)   (generator)', 'E = V − I · (Ra + jXs)   (motor)'],
          },
          {
            heading: 'Excitation, reactive power and synchronising',
            body: [
              'With P fixed by the shaft, the field current decides the reactive power. A V-curve plots armature current against field current: the minimum is at unity power factor. The excitation can be under, normal or over.',
              'To connect a generator to a live grid, its voltage, frequency, phase sequence and phase angle must all match the grid’s at the instant the breaker closes. With the dark-lamp method a lamp across each breaker pole goes dark when the two are in step.',
            ],
            bullets: [
              'Under-excited: E small, current leading, the machine absorbs reactive power; δ is large.',
              'Normally excited: unity power factor, the least current for this power.',
              'Over-excited: E large, current lagging (generator), the machine supplies reactive power.',
            ],
          },
        ],
        example: {
          heading: 'Worked example: a 4-pole generator on a 50 Hz grid',
          steps: [
            'A 4-pole generator on a 50 Hz grid runs at ns = 120 × 50 / 4 = 1500 rpm. Take V = 1 pu (220 V per phase) and Xs = 0.9 pu, Ra ≈ 0.',
            'It delivers rated current, I = 1 pu, at 0.9 power factor lagging: I = 0.9 − j0.436 pu. The drop is jXs·I = j0.9 × (0.9 − j0.436) = 0.392 + j0.810 pu.',
            'E = V + jXs·I = 1.392 + j0.810, so E = 1.611 pu at δ = 30.2°, about 354 V per phase. Check: (1.611 × 1 / 0.9) × sin 30.2° = 0.90 pu = P.',
            'The most this field can carry is E·V/Xs = 1.611 / 0.9 = 1.79 pu, so the machine runs at half its stability limit.',
            'Lower the field at the same 0.9 pu power until the power factor is unity: E = √(1² + 0.81²) = 1.287 pu, δ = 39.0°, and the current falls to its minimum, 0.9 pu. The angle grows as the field weakens.',
          ],
        },
        mistakes: [
          'Thinking more field current gives more real power. On the grid it changes the reactive power; real power comes from the shaft.',
          'Pushing the load angle past 90°. The steady-state limit is the peak of the power–angle curve; real machines run well below it.',
          'Confusing slip rings with a commutator. Slip rings are whole rings that feed DC straight to the rotor; a commutator is segmented and switches the coils.',
          'Closing the breaker when the lamps are bright. Bright lamps mean the voltages are out of step, and the surge can damage the machine.',
        ],
        faq: [
          {
            q: 'Why does a synchronous motor have no slip?',
            a: 'Its rotor is magnetised by DC, not by induced current, so it needs no speed difference to make torque. It locks to the rotating field and turns at exactly 120·f/P.',
          },
          {
            q: 'What does over-excited mean?',
            a: 'The field current is more than needed for unity power factor. The EMF E is larger than V, and the machine supplies reactive power to the grid. Under-excited is the opposite.',
          },
          {
            q: 'Why can a synchronous motor not start by itself?',
            a: 'At standstill the stator field sweeps past the rotor poles, so the pull on them changes direction every half cycle, 100 times a second at 50 Hz: far too fast for the heavy rotor to follow. Most motors have a damper (cage) winding to start as an induction motor, then the field is switched on near synchronous speed.',
          },
        ],
      },
      th: {
        nav: 'เครื่องจักรกลไฟฟ้าซิงโครนัส',
        h1: 'เครื่องจักรซิงโครนัส: มุมโหลด การกระตุ้น และการขนานเข้าระบบ',
        lead: 'ล็อกโรเตอร์ที่กระตุ้นด้วยไฟตรงเข้ากับสนามหมุน ยืดสปริงแม่เหล็กระหว่างทั้งสอง ลากแผนภาพเฟเซอร์ แล้วสับเบรกเกอร์เพื่อขนานเครื่องกำเนิดไฟฟ้าเข้าระบบ',
        card: 'โรเตอร์ที่ล็อกกับสนามและสลิปริง กราฟกำลังกับมุมโหลดและการหลุดซิงโครนัส ขั้วยื่น E = V + jXs·I การกระตุ้นกับเส้นโค้งรูปตัววี และการขนานเครื่องด้วยหลอดไฟ',
        sections: [
          {
            heading: 'โครงสร้างของเครื่องจักรซิงโครนัส',
            body: [
              'สเตเตอร์เหมือนของมอเตอร์เหนี่ยวนำ คือแกนเหล็กแผ่นบางซ้อนกันพร้อมขดลวดสามเฟส เรียกว่าอาร์เมเจอร์ (armature) กระแสในขดนี้สร้างสนามที่หมุนด้วยความเร็วซิงโครนัส ส่วนโรเตอร์เป็นแม่เหล็กไฟฟ้าที่ป้อนไฟตรงผ่านสลิปริง (slip rings) สองวง ขั้วของมันจึงอยู่กับที่บนเนื้อเหล็ก',
              'ขั้วโรเตอร์ล็อกกับสนามหมุนของสเตเตอร์ เครื่องจึงหมุนที่ความเร็วซิงโครนัสพอดีไม่ว่าโหลดเท่าใด ไม่มีสลิป เครื่องกำเนิดกังหันไอน้ำที่หมุนเร็วใช้โรเตอร์ทรงกระบอก (round rotor) สองหรือสี่ขั้ว ส่วนเครื่องกำเนิดพลังน้ำที่หมุนช้าใช้ขั้วยื่น (salient poles) จำนวนมาก',
            ],
            formulas: ['ns = 120 · f / P   (rpm; f หน่วย Hz, P = จำนวนขั้ว)'],
          },
          {
            heading: 'มุมโหลดและกราฟกำลังกับมุม',
            body: [
              'สนามสเตเตอร์กับสนามโรเตอร์ดึงกันไว้เหมือนสปริง เมื่อเป็นเครื่องกำเนิด กังหันดันโรเตอร์ให้นำหน้าสนามสเตเตอร์เป็นมุมโหลด (load angle) δ เมื่อเป็นมอเตอร์ โหลดรั้งโรเตอร์ให้ตามหลัง กำลังที่ส่งได้เพิ่มตาม sin δ',
              'แรงดึงแรงที่สุดที่ δ = 90° ถ้าเลยจากนั้นจะไม่มีมุมคงที่ใดส่งกำลังนั้นได้ โรเตอร์จึงลื่นข้ามขั้วและเครื่องหลุดซิงโครนัส (loses synchronism) ยอด E·V/Xs คือขีดจำกัดเสถียรภาพสภาวะคงตัว (steady-state stability limit) สนามที่แรงขึ้นจะยกยอดนี้ให้สูงขึ้น',
            ],
            formulas: ['P = (E · V / Xs) · sin δ', 'Pmax = E · V / Xs   (ที่ δ = 90°)'],
          },
          {
            heading: 'ขั้วยื่นและกำลังรีลักแตนซ์',
            body: [
              'ใต้ขั้วยื่น ช่องอากาศแคบ ระหว่างขั้ว ช่องอากาศกว้าง รีแอกแตนซ์ตามแนวขั้ว Xd จึงมากกว่ารีแอกแตนซ์ขวางขั้ว Xq โรเตอร์อยากเรียงตัวตามสนามสเตเตอร์แม้ไม่มีกระแสสนาม ทำให้เกิดพจน์รีลักแตนซ์ (reluctance) ที่เป็น sin 2δ เพิ่มเข้ามา',
            ],
            formulas: ['P = (E·V / Xd)·sin δ + (V² / 2)·(1/Xq − 1/Xd)·sin 2δ'],
          },
          {
            heading: 'วงจรสมมูลและแผนภาพเฟเซอร์',
            body: [
              'คิดทีละเฟส เครื่องคือ EMF E อยู่หลังรีแอกแตนซ์ซิงโครนัส (synchronous reactance) Xs และความต้านทานเล็ก ๆ Ra โดย Xs รวมรีแอกแตนซ์รั่วของขดลวดกับปฏิกิริยาอาร์เมเจอร์ (armature reaction) ซึ่งคือผลจากสนามของกระแสสเตเตอร์เอง',
              'สำหรับเครื่องกำเนิดที่กระแส I ไหลออก E = V + I·(Ra + jXs) เมื่อต่อกับระบบ V คงที่ กระแสสนามจึงกำหนดความยาวของ E และกำลังที่เพลากำหนดมุมของมัน',
            ],
            formulas: [
              'E = V + I · (Ra + jXs)   (เครื่องกำเนิด)',
              'E = V − I · (Ra + jXs)   (มอเตอร์)',
            ],
          },
          {
            heading: 'การกระตุ้น กำลังรีแอกทีฟ และการขนานเครื่อง',
            body: [
              'เมื่อเพลากำหนด P ไว้แล้ว กระแสสนามจะเป็นตัวตัดสินกำลังรีแอกทีฟ เส้นโค้งรูปตัววี (V-curve) คือกราฟกระแสอาร์เมเจอร์เทียบกับกระแสสนาม จุดต่ำสุดอยู่ที่ตัวประกอบกำลังเท่ากับหนึ่ง การกระตุ้น (excitation) แบ่งได้เป็นต่ำ ปกติ และเกิน',
              'การขนานเครื่องกำเนิดเข้ากับระบบที่มีไฟ ต้องให้แรงดัน ความถี่ ลำดับเฟส และมุมเฟสตรงกับของระบบในขณะที่สับเบรกเกอร์ วิธีหลอดมืด (dark-lamp method) ใช้หลอดไฟคร่อมเบรกเกอร์แต่ละขั้ว หลอดจะดับเมื่อทั้งสองตรงจังหวะกัน',
            ],
            bullets: [
              'กระตุ้นต่ำ: E น้อย กระแสนำหน้า เครื่องดูดกำลังรีแอกทีฟ และ δ กว้าง',
              'กระตุ้นปกติ: ตัวประกอบกำลังเท่ากับหนึ่ง กระแสน้อยที่สุดสำหรับกำลังนี้',
              'กระตุ้นเกิน: E มาก กระแสล้าหลัง (เครื่องกำเนิด) เครื่องจ่ายกำลังรีแอกทีฟ',
            ],
          },
        ],
        example: {
          heading: 'ตัวอย่าง: เครื่องกำเนิด 4 ขั้วบนระบบ 50 Hz',
          steps: [
            'เครื่องกำเนิด 4 ขั้วบนระบบ 50 Hz หมุนที่ ns = 120 × 50 / 4 = 1500 rpm ให้ V = 1 pu (220 V ต่อเฟส) Xs = 0.9 pu และ Ra ≈ 0',
            'เครื่องจ่ายกระแสพิกัด I = 1 pu ที่ตัวประกอบกำลัง 0.9 ล้าหลัง: I = 0.9 − j0.436 pu แรงดันตก jXs·I = j0.9 × (0.9 − j0.436) = 0.392 + j0.810 pu',
            'E = V + jXs·I = 1.392 + j0.810 ดังนั้น E = 1.611 pu ที่ δ = 30.2° ประมาณ 354 V ต่อเฟส ตรวจสอบ: (1.611 × 1 / 0.9) × sin 30.2° = 0.90 pu = P',
            'สนามขนาดนี้ส่งกำลังได้มากสุด E·V/Xs = 1.611 / 0.9 = 1.79 pu เครื่องจึงทำงานที่ประมาณครึ่งหนึ่งของขีดจำกัดเสถียรภาพ',
            'ลดสนามลงที่กำลังเท่าเดิม 0.9 pu จนตัวประกอบกำลังเท่ากับหนึ่ง: E = √(1² + 0.81²) = 1.287 pu, δ = 39.0° และกระแสลดลงต่ำสุดที่ 0.9 pu มุมโหลดกว้างขึ้นเมื่อสนามอ่อนลง',
          ],
        },
        mistakes: [
          'คิดว่าเพิ่มกระแสสนามแล้วได้กำลังจริงมากขึ้น เมื่อต่อกับระบบ สนามเปลี่ยนกำลังรีแอกทีฟ ส่วนกำลังจริงมาจากเพลา',
          'ดันมุมโหลดให้เลย 90° ขีดจำกัดสภาวะคงตัวคือยอดของกราฟกำลังกับมุม เครื่องจริงทำงานต่ำกว่านั้นมาก',
          'สับสนสลิปริงกับคอมมิวเทเตอร์ สลิปริงเป็นวงเต็มที่ป้อนไฟตรงเข้าโรเตอร์ตรง ๆ ส่วนคอมมิวเทเตอร์แบ่งเป็นซี่และสลับขดลวด',
          'สับเบรกเกอร์ตอนที่หลอดสว่าง หลอดสว่างแปลว่าแรงดันไม่ตรงจังหวะ กระแสกระชากอาจทำให้เครื่องเสียหาย',
        ],
        faq: [
          {
            q: 'ทำไมมอเตอร์ซิงโครนัสจึงไม่มีสลิป',
            a: 'โรเตอร์ถูกทำให้เป็นแม่เหล็กด้วยไฟตรง ไม่ได้อาศัยกระแสเหนี่ยวนำ จึงไม่ต้องมีผลต่างความเร็วเพื่อสร้างแรงบิด มันล็อกกับสนามหมุนและหมุนที่ 120·f/P พอดี',
          },
          {
            q: 'กระตุ้นเกินหมายความว่าอะไร',
            a: 'กระแสสนามมากกว่าที่ต้องใช้ให้ตัวประกอบกำลังเท่ากับหนึ่ง EMF E จึงสูงกว่า V และเครื่องจ่ายกำลังรีแอกทีฟเข้าระบบ กระตุ้นต่ำคือกรณีตรงข้าม',
          },
          {
            q: 'ทำไมมอเตอร์ซิงโครนัสจึงสตาร์ตเองไม่ได้',
            a: 'ตอนหยุดนิ่ง สนามสเตเตอร์กวาดผ่านขั้วโรเตอร์ แรงดึงจึงกลับทิศทุกครึ่งไซเคิล คือ 100 ครั้งต่อวินาทีที่ 50 Hz เร็วเกินกว่าโรเตอร์ที่หนักจะตามทัน มอเตอร์ส่วนใหญ่จึงมีขดลวดแดมเปอร์ (แบบกรงกระรอก) เพื่อสตาร์ตแบบมอเตอร์เหนี่ยวนำ แล้วจึงจ่ายสนามเมื่อใกล้ความเร็วซิงโครนัส',
          },
        ],
      },
    },
  },
];
