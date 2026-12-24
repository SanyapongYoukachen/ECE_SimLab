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
];
