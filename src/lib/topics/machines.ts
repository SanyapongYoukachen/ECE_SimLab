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
];
