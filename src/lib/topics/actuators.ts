import type { ActuatorTab } from '@/lib/state/schemas';
import type { Topic } from './types';

/**
 * Actuators module topics. Worked examples use the simulator's default
 * values, so the numbers in the text are the numbers on screen.
 */
export const ACTUATOR_TOPICS: readonly Topic<ActuatorTab>[] = [
  {
    module: 'actuators',
    slug: 'relay',
    mode: 'relay',
    seo: {
      title: 'Relay Simulator — Coil, Armature, NO and NC Contacts',
      description:
        'How an electromagnetic relay works: its circuit symbol beside its internal structure. Coil current, pull-in threshold, armature and NO/NC contacts switching a load.',
      keywords: [
        'relay simulator',
        'how a relay works',
        'relay circuit symbol',
        'NO NC contacts',
        'relay coil current',
        'pull-in current',
        'electromagnetic relay',
        'รีเลย์',
        'หน้าสัมผัส NO NC',
      ],
      teaches: [
        'Electromagnetic relay',
        'Relay circuit symbol',
        'Pull-in current',
        'NO and NC contacts',
        'Isolation between circuits',
      ],
    },
    text: {
      en: {
        nav: 'Relay',
        h1: 'The relay: coil, armature and NO/NC contacts',
        lead: 'Raise the coil current past the pull-in threshold and watch the armature snap over, in the circuit symbol and inside the part, switching the load on.',
        card: 'The relay symbol beside its internal structure, coil current and pull-in, the armature and spring, and NO/NC contacts switching a load.',
        sections: [
          {
            heading: 'Inside a relay',
            body: [
              'A relay is a switch worked by an electromagnet. A coil is wound on an iron core. Above it, a hinged iron armature is held up by a spring, and the armature carries the moving contact, called COM. With no coil current the spring holds COM against the normally closed contact, NC. Pass current through the coil and the core becomes a magnet, pulls the armature down against the spring, and COM moves over to the normally open contact, NO.',
            ],
          },
          {
            heading: 'Reading the circuit symbol',
            body: [
              'On a circuit diagram the coil is a rectangle with two terminals, usually A1 and A2, labelled with the relay’s name, such as K1. The contacts are drawn as a switch: a blade at COM that rests on NC and can move to NO. A dashed line from the coil to the blade means they are one part, linked mechanically rather than electrically.',
              'Contacts are always drawn in their de-energized position, so NC is shown closed and NO open.',
            ],
            bullets: [
              'A1, A2: the coil terminals',
              'COM: common, the moving contact',
              'NC: normally closed, joined to COM while the coil is off',
              'NO: normally open, joined to COM only while the coil is energized',
            ],
          },
          {
            heading: 'Coil current and pull-in',
            body: [
              'The coil is a resistance, so its current follows Ohm’s law. The armature moves only once that current makes enough magnetic force to beat the spring: the pull-in current. Below it nothing happens, however close you get; above it the armature snaps over.',
            ],
            formulas: [
              'I_coil = V_coil / R_coil',
              'energized when I_coil ≥ I_pull-in',
              'I_load = V_load / R_load   (through NO, only while energized)',
            ],
          },
          {
            heading: 'Why use a relay',
            body: [
              'The coil circuit and the contact circuit are electrically separate. A few milliamps from a 5 V microcontroller, through a transistor, can switch a 230 V mains load with no electrical connection between the two. A diode is fitted across the coil in practice, because the coil’s inductance kicks back a high voltage when it is switched off.',
            ],
          },
        ],
        example: {
          heading: 'Worked example (the simulator’s default values)',
          steps: [
            'V_coil = 5 V, R_coil = 400 Ω, pull-in 20 mA; the load is 12 V across 100 Ω, wired through NO.',
            'I_coil = 5 / 400 = 12.5 mA, below 20 mA: the relay stays de-energized, COM rests on NC and no load current flows.',
            'To pull in, the coil needs at least 20 mA × 400 Ω = 8 V.',
            'At 12 V: I_coil = 30 mA, the armature pulls in, COM closes onto NO and I_load = 12 / 100 = 0.12 A.',
          ],
        },
        mistakes: [
          'Reading NO and NC from a powered relay. Normally open and normally closed describe the contacts with no coil current, which is also how they are drawn.',
          'Driving a relay coil straight from a microcontroller pin. Most coils need more current than a pin can give, and the switch-off spike can damage it; use a transistor and a flyback diode.',
          'Expecting it to release at the pull-in current. Real relays let go at a lower drop-out current, which stops them chattering; the simulator uses one threshold for both.',
        ],
        faq: [
          {
            q: 'How does a relay work?',
            a: 'Current through the coil magnetizes an iron core, which pulls a hinged armature against a spring. The armature moves the common contact from NC to NO. Cut the current and the spring pulls it back.',
          },
          {
            q: 'What do NO and NC mean on a relay?',
            a: 'NO (normally open) connects to COM only while the coil is energized. NC (normally closed) connects to COM while the coil is off. Both names describe the relay at rest.',
          },
          {
            q: 'What is relay pull-in current?',
            a: 'The smallest coil current that makes enough magnetic force to pull the armature over. With a coil resistance R, it sets the minimum coil voltage, I_pull-in × R.',
          },
        ],
      },
      th: {
        nav: 'รีเลย์',
        h1: 'รีเลย์: คอยล์ อาร์เมเจอร์ และหน้าสัมผัส NO/NC',
        lead: 'เพิ่มกระแสคอยล์ให้เกินค่าดึงเข้าแล้วดูอาร์เมเจอร์สะบัดข้าม ทั้งในสัญลักษณ์วงจรและภายในตัวอุปกรณ์ แล้วโหลดก็ทำงาน',
        card: 'สัญลักษณ์รีเลย์คู่กับโครงสร้างภายใน กระแสคอยล์และค่าดึงเข้า อาร์เมเจอร์และสปริง และหน้าสัมผัส NO/NC ที่สวิตช์โหลด',
        sections: [
          {
            heading: 'ภายในรีเลย์',
            body: [
              'รีเลย์คือสวิตช์ที่ทำงานด้วยแม่เหล็กไฟฟ้า คอยล์พันอยู่บนแกนเหล็ก เหนือขึ้นไปมีอาร์เมเจอร์เหล็กแบบบานพับถูกสปริงยกไว้ อาร์เมเจอร์พาหน้าสัมผัสที่เคลื่อนที่ได้ซึ่งเรียกว่า COM เมื่อไม่มีกระแสคอยล์ สปริงกด COM ไว้กับหน้าสัมผัสปกติปิด NC เมื่อจ่ายกระแสให้คอยล์ แกนเหล็กจะกลายเป็นแม่เหล็ก ดึงอาร์เมเจอร์ลงชนะแรงสปริง และ COM ย้ายไปแตะหน้าสัมผัสปกติเปิด NO',
            ],
          },
          {
            heading: 'การอ่านสัญลักษณ์วงจร',
            body: [
              'ในแผนภาพวงจร คอยล์เขียนเป็นสี่เหลี่ยมที่มีสองขั้ว ปกติคือ A1 และ A2 พร้อมชื่อรีเลย์ เช่น K1 หน้าสัมผัสเขียนเป็นสวิตช์ คือใบสวิตช์ที่ COM ซึ่งพักอยู่ที่ NC และย้ายไป NO ได้ เส้นประจากคอยล์ไปยังใบสวิตช์หมายความว่าทั้งสองเป็นอุปกรณ์ชิ้นเดียวกัน เชื่อมกันทางกล ไม่ใช่ทางไฟฟ้า',
              'หน้าสัมผัสจะเขียนในสถานะที่ไม่ได้จ่ายไฟเสมอ NC จึงแสดงเป็นปิด และ NO แสดงเป็นเปิด',
            ],
            bullets: [
              'A1, A2: ขั้วของคอยล์',
              'COM: ขั้วร่วม คือหน้าสัมผัสที่เคลื่อนที่',
              'NC: ปกติปิด ต่อกับ COM ขณะคอยล์ไม่ได้รับไฟ',
              'NO: ปกติเปิด ต่อกับ COM เฉพาะขณะคอยล์ได้รับไฟ',
            ],
          },
          {
            heading: 'กระแสคอยล์และค่าดึงเข้า',
            body: [
              'คอยล์เป็นความต้านทาน กระแสจึงเป็นไปตามกฎของโอห์ม อาร์เมเจอร์จะขยับก็ต่อเมื่อกระแสนั้นสร้างแรงแม่เหล็กมากพอที่จะชนะสปริง เรียกว่ากระแสดึงเข้า ต่ำกว่านี้ไม่มีอะไรเกิดขึ้นไม่ว่าจะใกล้แค่ไหน สูงกว่านี้อาร์เมเจอร์จะสะบัดข้ามไป',
            ],
            formulas: [
              'I_coil = V_coil / R_coil',
              'ทำงานเมื่อ I_coil ≥ I_pull-in',
              'I_load = V_load / R_load   (ผ่าน NO เฉพาะขณะทำงาน)',
            ],
          },
          {
            heading: 'ทำไมต้องใช้รีเลย์',
            body: [
              'วงจรคอยล์และวงจรหน้าสัมผัสแยกจากกันทางไฟฟ้า กระแสไม่กี่มิลลิแอมป์จากไมโครคอนโทรลเลอร์ 5 V ผ่านทรานซิสเตอร์ สวิตช์โหลดไฟบ้าน 230 V ได้โดยไม่มีการเชื่อมต่อทางไฟฟ้าระหว่างกัน ในทางปฏิบัติจะต่อไดโอดคร่อมคอยล์ไว้ เพราะความเหนี่ยวนำของคอยล์สร้างแรงดันย้อนกลับสูงเมื่อถูกตัดไฟ',
            ],
          },
        ],
        example: {
          heading: 'ตัวอย่างการคำนวณ (ค่าเริ่มต้นของโปรแกรมจำลอง)',
          steps: [
            'V_coil = 5 V, R_coil = 400 Ω, ค่าดึงเข้า 20 mA โหลดคือ 12 V คร่อม 100 Ω ต่อผ่าน NO',
            'I_coil = 5 / 400 = 12.5 mA ต่ำกว่า 20 mA รีเลย์จึงไม่ทำงาน COM พักอยู่ที่ NC และไม่มีกระแสโหลด',
            'คอยล์ต้องการแรงดันอย่างน้อย 20 mA × 400 Ω = 8 V จึงจะดึงเข้า',
            'ที่ 12 V: I_coil = 30 mA อาร์เมเจอร์ดึงเข้า COM แตะ NO และ I_load = 12 / 100 = 0.12 A',
          ],
        },
        mistakes: [
          'อ่าน NO และ NC จากรีเลย์ที่กำลังได้รับไฟ ปกติเปิดและปกติปิดหมายถึงหน้าสัมผัสเมื่อไม่มีกระแสคอยล์ ซึ่งก็คือสถานะที่ใช้เขียนในแผนภาพด้วย',
          'ขับคอยล์รีเลย์จากขาไมโครคอนโทรลเลอร์โดยตรง คอยล์ส่วนใหญ่ต้องการกระแสมากกว่าที่ขาจ่ายได้ และแรงดันกระชากตอนตัดไฟอาจทำให้เสียหาย ควรใช้ทรานซิสเตอร์และไดโอดกันแรงดันย้อนกลับ',
          'คาดว่ารีเลย์จะปล่อยที่ค่ากระแสดึงเข้า รีเลย์จริงปล่อยที่กระแสดรอปเอาต์ซึ่งต่ำกว่า ช่วยไม่ให้หน้าสัมผัสสั่นกระพือ โปรแกรมจำลองใช้ค่าขีดเดียวสำหรับทั้งสองกรณี',
        ],
        faq: [
          {
            q: 'รีเลย์ทำงานอย่างไร?',
            a: 'กระแสผ่านคอยล์ทำให้แกนเหล็กเป็นแม่เหล็ก ดึงอาร์เมเจอร์แบบบานพับให้ชนะสปริง อาร์เมเจอร์ย้ายหน้าสัมผัสร่วมจาก NC ไป NO ตัดกระแสแล้วสปริงจะดึงกลับ',
          },
          {
            q: 'NO และ NC บนรีเลย์หมายถึงอะไร?',
            a: 'NO (ปกติเปิด) ต่อกับ COM เฉพาะขณะคอยล์ได้รับไฟ NC (ปกติปิด) ต่อกับ COM ขณะคอยล์ไม่ได้รับไฟ ทั้งสองชื่ออธิบายรีเลย์ในสภาวะพัก',
          },
          {
            q: 'กระแสดึงเข้าของรีเลย์คืออะไร?',
            a: 'กระแสคอยล์ที่น้อยที่สุดที่สร้างแรงแม่เหล็กพอจะดึงอาร์เมเจอร์ข้ามไป เมื่อคอยล์มีความต้านทาน R ค่านี้กำหนดแรงดันคอยล์ต่ำสุดเท่ากับ I_pull-in × R',
          },
        ],
      },
    },
  },
];
