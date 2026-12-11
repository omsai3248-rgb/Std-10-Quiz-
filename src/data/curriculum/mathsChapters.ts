import type { QuizChapter, QuizQuestion } from "../../types/models";

// From MathsPrashna01To02.kt
const mathsPrashna01Chapter: QuizChapter = {
    id: "maths_q01",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 1",
    title: "દ્વિચલ સુરેખ સમીકરણયુગ્મ",
    subtitle: "પ્રકરણ 3 • 20 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    isFreeUnlocked: true,
    questions: [
        {
            id: "m_q01_01",
            questionText: "1) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય, તો તેના ઉકેલ ________ હોય છે. (March-2024)",
            options: ["એક", "બે", "અનંત", "ઉકેલ ન મળે"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: આપેલ શરત \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} છે.\nસ્ટેપ 2: આ શરત મુજબ બંને સુરેખ સમીકરણોની રેખાઓ એક બિંદુમાં છેદે છે.\nસ્ટેપ 3: તેથી સમીકરણયુગ્મને માત્ર એક (અનન્ય) ઉકેલ મળે છે."
        },
        {
            id: "m_q01_02",
            questionText: "2) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોય, તો તેના ઉકેલ ________ હોય છે.",
            options: ["એક", "અનંત", "ત્રણ", "ઉકેલ ન મળે"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: આપેલ શરત \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} છે.\nસ્ટેપ 2: આ કિસ્સામાં બંને રેખાઓ પરસ્પર સમાંતર મળે છે અને ક્યારેય છેદતી નથી.\nસ્ટેપ 3: તેથી સમીકરણયુગ્મનો કોઈ ઉકેલ ન મળે (અસંગત યુગ્મ)."
        },
        {
            id: "m_q01_03",
            questionText: "3) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય, તો તેના ઉકેલ ________ હોય છે.",
            options: ["અનંત", "એક", "ત્રણ", "ઉકેલ શક્ય નથી"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: આપેલ શરત \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} છે.\nસ્ટેપ 2: બંને સમીકરણો એક જ રેખા દર્શાવે છે (સંપાતી રેખાઓ).\nસ્ટેપ 3: રેખા પરનાં દરેક બિંદુ સામાન્ય હોવાથી અનંત ઉકેલ મળે છે."
        },
        {
            id: "m_q01_04",
            questionText: "4) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ ________ હોય છે.",
            options: ["છેદતી રેખાઓ", "સમાંતર રેખાઓ", "સંપાતી રેખાઓ", "આપેલ પૈકી એકપણ નહીં"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ગુણોત્તરની સરખામણી \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} આપેલ છે.\nસ્ટેપ 2: જ્યારે x અને y ના સહગુણકોના ગુણોત્તર સમાન ન હોય ત્યારે બંને રેખાઓનો ઢાળ જુદો હોય છે.\nસ્ટેપ 3: આથી આલેખ પર એક બિંદુમાં છેદતી રેખાઓ મળે છે."
        },
        {
            id: "m_q01_05",
            questionText: "5) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ ________ હોય છે.",
            options: ["છેદતી રેખાઓ", "સમાંતર રેખાઓ", "સંપાતી રેખાઓ", "આપેલ પૈકી એકપણ નહીં"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શરત \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} દર્શાવે છે કે બંને રેખાઓનો ઢાળ સરખો છે પરંતુ y-અંતઃખંડ જુદો છે.\nસ્ટેપ 2: તેથી આલેખાત્મક સ્વરૂપ સમાંતર રેખાઓ મળે છે."
        },
        {
            id: "m_q01_06",
            questionText: "6) દ્વિચલ સુરેખ સમીકરણયુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ ________ હોય છે.",
            options: ["છેદતી રેખાઓ", "સમાંતર રેખાઓ", "સંપાતી રેખાઓ", "આપેલ પૈકી એકપણ નહીં"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય ત્યારે બંને સમીકરણો સમતુલ્ય હોય છે.\nસ્ટેપ 2: બંને રેખાઓ એકબીજા પર બંધબેસતી આવે છે, જેને સંપાતી રેખાઓ કહેવાય."
        },
        {
            id: "m_q01_07",
            questionText: "7) સમીકરણ 2x + 3y = 5 અને 4x + 6y - 10 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "અનન્ય", "એક", "એકપણ નહીં"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રમાણિત સ્વરૂપ: 2x + 3y - 5 = 0 અને 4x + 6y - 10 = 0.\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{2}{4} = \\frac{1}{2}, \\frac{b_1}{b_2} = \\frac{3}{6} = \\frac{1}{2}, \\frac{c_1}{c_2} = \\frac{-5}{-10} = \\frac{1}{2}.\nસ્ટેપ 3: અહીં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોવાથી અનંત ઉકેલ છે."
        },
        {
            id: "m_q01_08",
            questionText: "8) સમીકરણ 2x + y = 0 અને 3x + 4y - 20 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "બે", "એક", "એકપણ નહીં"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: સહગુણકો: a_1 = 2, b_1 = 1 અને a_2 = 3, b_2 = 4.\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{2}{3} અને \\frac{b_1}{b_2} = \\frac{1}{4}.\nસ્ટેપ 3: \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોવાથી સમીકરણયુગ્મને માત્ર એક (અનન્ય) ઉકેલ છે."
        },
        {
            id: "m_q01_09",
            questionText: "9) સમીકરણ 5x - 4y + 8 = 0 અને 7x + 6y - 9 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "બે", "એક", "એકપણ નહીં"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: a_1 = 5, b_1 = -4 અને a_2 = 7, b_2 = 6.\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{5}{7} અને \\frac{b_1}{b_2} = \\frac{-4}{6} = \\frac{-2}{3}.\nસ્ટેપ 3: \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોવાથી માત્ર એક ઉકેલ છે."
        },
        {
            id: "m_q01_10",
            questionText: "10) સમીકરણ 9x + 3y + 12 = 0 અને 18x + 6y + 24 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "અનન્ય", "એક", "એકપણ નહીં"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{9}{18} = \\frac{1}{2}.\nસ્ટેપ 2: \\frac{b_1}{b_2} = \\frac{3}{6} = \\frac{1}{2} અને \\frac{c_1}{c_2} = \\frac{12}{24} = \\frac{1}{2}.\nસ્ટેપ 3: ત્રણેય ગુણોત્તર સમાન હોવાથી અનંત ઉકેલ મળે."
        },
        {
            id: "m_q01_11",
            questionText: "11) સમીકરણ 6x - 3y + 10 = 0 અને 2x - y + 9 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "અનન્ય", "એક", "એકપણ નહીં"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{6}{2} = 3 અને \\frac{b_1}{b_2} = \\frac{-3}{-1} = 3.\nસ્ટેપ 2: \\frac{c_1}{c_2} = \\frac{10}{9}.\nસ્ટેપ 3: અહીં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોવાથી રેખાઓ સમાંતર છે, તેથી એકપણ ઉકેલ નહીં."
        },
        {
            id: "m_q01_12",
            questionText: "12) જો 2x + 3y = 7 અને 3x + 2y = 3 હોય, તો x - y = ________ છે.",
            options: ["4", "-4", "2", "-2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમીકરણ (1): 2x + 3y = 7 અને સમીકરણ (2): 3x + 2y = 3.\nસ્ટેપ 2: સમીકરણ (1) માંથી સમીકરણ (2) બાદ કરતાં: (2x + 3y) - (3x + 2y) = 7 - 3.\nસ્ટેપ 3: -x + y = 4 ⇒ બંને બાજુ (-) ચિહ્ન વડે ગુણતાં x - y = -4 મળે."
        },
        {
            id: "m_q01_13",
            questionText: "13) સમીકરણયુગ્મ 2x + 4y + 10 = 0 અને 6x - 12y + 2 = 0 ને ________ છે.",
            options: ["અનંત ઉકેલ", "અનન્ય ઉકેલ", "બે ઉકેલ", "ઉકેલ ન મળે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{2}{6} = \\frac{1}{3}.\nસ્ટેપ 2: \\frac{b_1}{b_2} = \\frac{4}{-12} = -\\frac{1}{3}.\nસ્ટેપ 3: \\frac{1}{3} ≠ -\\frac{1}{3} એટલે કે \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2}, તેથી અનન્ય ઉકેલ મળે."
        },
        {
            id: "m_q01_14",
            questionText: "14) પાંચ વર્ષ પહેલાં સીતા અને ગીતાની ઉંમરનો સરવાળો 40 વર્ષ હતો, તો તેમની હાલની ઉંમરનો સરવાળો ________ થાય.",
            options: ["45 વર્ષ", "50 વર્ષ", "40 વર્ષ", "30 વર્ષ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ધારો કે સીતા અને ગીતાની હાલની ઉંમર x અને y વર્ષ છે.\nસ્ટેપ 2: 5 વર્ષ પહેલાં: (x - 5) + (y - 5) = 40 ⇒ x + y - 10 = 40.\nસ્ટેપ 3: તેથી હાલની ઉંમરનો સરવાળો x + y = 40 + 10 = 50 વર્ષ થાય."
        },
        {
            id: "m_q01_15",
            questionText: "15) જો 13x + 19y = 90 અને 19x + 13y = 70 હોય, તો x + y = ________.",
            options: ["1", "3", "5", "7"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બંને સમીકરણોનો સરવાળો કરતાં: (13x + 19y) + (19x + 13y) = 90 + 70.\nસ્ટેપ 2: 32x + 32y = 160 ⇒ 32(x + y) = 160.\nસ્ટેપ 3: x + y = \\frac{160}{32} = 5."
        },
        {
            id: "m_q01_16",
            questionText: "16) જો x = 2 અને y = 3 એ સુરેખ સમીકરણ 5x - 3y = k નો એક ઉકેલ હોય, તો k = ________.",
            options: ["0", "1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમીકરણ 5x - 3y = k માં x = 2 અને y = 3 મૂકતાં.\nસ્ટેપ 2: 5(2) - 3(3) = k ⇒ 10 - 9 = k.\nસ્ટેપ 3: તેથી k = 1 મળે."
        },
        {
            id: "m_q01_17",
            questionText: "17) સમીકરણ x + 2y - 4 = 0 અને 2x + 4y - 12 = 0 ને ________ ઉકેલ છે.",
            options: ["અનંત", "અનન્ય", "એક", "ઉકેલ નથી"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{1}{2} અને \\frac{b_1}{b_2} = \\frac{2}{4} = \\frac{1}{2}.\nસ્ટેપ 2: \\frac{c_1}{c_2} = \\frac{-4}{-12} = \\frac{1}{3}.\nસ્ટેપ 3: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોવાથી ઉકેલ નથી."
        },
        {
            id: "m_q01_18",
            questionText: "18) દ્વિચલ સુરેખ સમીકરણયુગ્મ 2x + 3y - 4 = 0 અને 6x + 9y - 12 = 0 ને ________. (June-2025)",
            options: ["એક ઉકેલ છે", "બે ઉકેલ છે", "અનંત ઉકેલ છે", "એક પણ ઉકેલ નથી"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{2}{6} = \\frac{1}{3}, \\frac{b_1}{b_2} = \\frac{3}{9} = \\frac{1}{3}, \\frac{c_1}{c_2} = \\frac{-4}{-12} = \\frac{1}{3}.\nસ્ટેપ 2: ત્રણેય ગુણોત્તર સમાન હોવાથી રેખાઓ સંપાતી છે.\nસ્ટેપ 3: તેથી અનંત ઉકેલ છે."
        },
        {
            id: "m_q01_19",
            questionText: "19) દ્વિચલ સુરેખ સમીકરણયુગ્મ 2x + 3y = 9 અને ________ નો આલેખ સંપાતી રેખાઓ મળે છે. (March-2026)",
            options: ["4x + 6y - 18 = 0", "-4x + 6y - 18 = 0", "4x + 6y + 18 = 0", "4x - 6y - 18 = 0"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રથમ સમીકરણ 2x + 3y - 9 = 0 છે.\nસ્ટેપ 2: સંપાતી રેખાઓ માટે બંને બાજુ 2 વડે ગુણતાં: 2(2x + 3y - 9) = 0.\nસ્ટેપ 3: 4x + 6y - 18 = 0 મળે છે, જ્યાં \\frac{2}{4} = \\frac{3}{6} = \\frac{-9}{-18} = \\frac{1}{2}."
        },
        {
            id: "m_q01_20",
            questionText: "20) દ્વિચલ સુરેખ સમીકરણયુગ્મ 2x + 3y - 5 = 0 અને 4x + ky - 10 = 0 ને અનંત ઉકેલ હોય, તો k = ________. (June-2026)",
            options: ["6", "-6", "3", "-3"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અનંત ઉકેલ માટે શરત \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} છે.\nસ્ટેપ 2: \\frac{2}{4} = \\frac{3}{k} ⇒ \\frac{1}{2} = \\frac{3}{k}.\nસ્ટેપ 3: ચોકડી ગુણાકાર કરતાં k = 3 × 2 = 6."
        }
    ]
}

const mathsPrashna02Chapter: QuizChapter = {
    id: "maths_q02",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 2",
    title: "દ્વિઘાત સમીકરણ",
    subtitle: "પ્રકરણ 4 • 17 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    questions: [
        {
            id: "m_q02_01",
            questionText: "1) જો ________ થાય તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બે બીજ સમાન અને વાસ્તવિક હોય. (March-2024)",
            options: ["b^2 - 4ac < 0", "b^2 - 4ac = 0", "b^2 - 4ac > 0", "b^2 - 4ac ≠ 0"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: દ્વિઘાત સમીકરણનો વિવેચક D = b^2 - 4ac છે.\nસ્ટેપ 2: જ્યારે વિવેચક શૂન્ય એટલે કે b^2 - 4ac = 0 હોય, ત્યારે બંને બીજ \\frac{-b}{2a} સમાન અને વાસ્તવિક મળે છે."
        },
        {
            id: "m_q02_02",
            questionText: "2) જો ________ થાય તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બે બીજ ભિન્ન અને વાસ્તવિક હોય.",
            options: ["b^2 - 4ac < 0", "b^2 - 4ac = 0", "b^2 - 4ac > 0", "b^2 - 4ac ≠ 0"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વિવેચક D = b^2 - 4ac ધન (> 0) હોય ત્યારે √D નું વાસ્તવિક મૂલ્ય મળે છે.\nસ્ટેપ 2: તેથી \\frac{-b + √D}{2a} અને \\frac{-b - √D}{2a} એમ બે ભિન્ન અને વાસ્તવિક બીજ મળે છે."
        },
        {
            id: "m_q02_03",
            questionText: "3) જો ________ થાય તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બીજ વાસ્તવિક ન મળે.",
            options: ["b^2 - 4ac < 0", "b^2 - 4ac = 0", "b^2 - 4ac > 0", "b^2 - 4ac ≠ 0"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: જો D = b^2 - 4ac < 0 (ઋણ) હોય, તો ઋણ સંખ્યાનું વર્ગમૂળ વાસ્તવિક સંખ્યા હોતી નથી.\nસ્ટેપ 2: તેથી સમીકરણના વાસ્તવિક બીજ મળતાં નથી."
        },
        {
            id: "m_q02_04",
            questionText: "4) દ્વિઘાત સમીકરણના વિવેચકનું સૂત્ર ________ છે.",
            options: ["D = b^2 - 4ac", "D = b^2 + 4ac", "D = b - 4ac", "D = c^2 - 4ab"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રમાણિત દ્વિઘાત સમીકરણ ax^2 + bx + c = 0 માટે વિવેચક (Discriminant) D = b^2 - 4ac સૂત્રથી શોધાય છે."
        },
        {
            id: "m_q02_05",
            questionText: "5) જો b^2 - 4ac ____ 0 હોય, તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બે સમાન વાસ્તવિક ઉકેલ મળે.",
            options: ["<", "=", ">", "≠"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બે સમાન અને વાસ્તવિક બીજ મળવાની શરત b^2 - 4ac = 0 છે.\nસ્ટેપ 2: તેથી ખાલી જગ્યામાં '=' ચિહ્ન આવે."
        },
        {
            id: "m_q02_06",
            questionText: "6) જો b^2 - 4ac ____ 0 હોય, તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બે વાસ્તવિક અને ભિન્ન ઉકેલ મળે.",
            options: ["<", "=", ">", "≠"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બે વાસ્તવિક અને ભિન્ન ઉકેલ માટે વિવેચક ધન હોવો જરૂરી છે, એટલે કે b^2 - 4ac > 0."
        },
        {
            id: "m_q02_07",
            questionText: "7) જો b^2 - 4ac ____ 0 હોય, તો દ્વિઘાત સમીકરણ ax^2 + bx + c = 0, (a ≠ 0) ના બીજ વાસ્તવિક ન મળે.",
            options: ["<", "=", ">", "≠"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વાસ્તવિક બીજ ન મળે તે માટે વિવેચક ઋણ હોવો જોઈએ, એટલે કે b^2 - 4ac < 0."
        },
        {
            id: "m_q02_08",
            questionText: "8) દ્વિઘાત સમીકરણ 3x^2 - 6x + 2 = 0 ના વિવેચકની કિંમત ________ છે.",
            options: ["-12", "12", "-60", "60"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમીકરણ 3x^2 - 6x + 2 = 0 ને ax^2 + bx + c = 0 સાથે સરખાવતાં a = 3, b = -6, c = 2.\nસ્ટેપ 2: D = b^2 - 4ac = (-6)^2 - 4(3)(2).\nસ્ટેપ 3: D = 36 - 24 = 12."
        },
        {
            id: "m_q02_09",
            questionText: "9) દ્વિઘાત સમીકરણ x^2 + 5x + 5 = 0 ના વિવેચકની કિંમત ________ છે.",
            options: ["-5", "5", "-45", "45"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = 5, c = 5 છે.\nસ્ટેપ 2: D = b^2 - 4ac = (5)^2 - 4(1)(5).\nસ્ટેપ 3: D = 25 - 20 = 5."
        },
        {
            id: "m_q02_10",
            questionText: "10) દ્વિઘાત સમીકરણ 3x^2 - 4x - 1 = 0 ના વિવેચકની કિંમત ________ છે.",
            options: ["0", "4", "12", "28"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: અહીં a = 3, b = -4, c = -1 છે.\nસ્ટેપ 2: D = b^2 - 4ac = (-4)^2 - 4(3)(-1).\nસ્ટેપ 3: D = 16 + 12 = 28."
        },
        {
            id: "m_q02_11",
            questionText: "11) દ્વિઘાત સમીકરણ 4x^2 - 4x + 1 = 0 ના વિવેચકની કિંમત ________ છે. (June-2026)",
            options: ["32", "0", "-32", "64"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં a = 4, b = -4, c = 1 છે.\nસ્ટેપ 2: D = b^2 - 4ac = (-4)^2 - 4(4)(1).\nસ્ટેપ 3: D = 16 - 16 = 0."
        },
        {
            id: "m_q02_12",
            questionText: "12) દ્વિઘાત સમીકરણ x^2 + 6x + 9 = 0 ના વિવેચકની કિંમત ________ છે.",
            options: ["18", "36", "72", "0"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = 6, c = 9 છે.\nસ્ટેપ 2: D = b^2 - 4ac = (6)^2 - 4(1)(9).\nસ્ટેપ 3: D = 36 - 36 = 0."
        },
        {
            id: "m_q02_13",
            questionText: "13) x^2 + 6x + 7 = 0 ને પૂર્ણવર્ગ બનાવવા ________ ઉમેરવા પડે.",
            options: ["1", "2", "3", "4"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: x^2 + 6x ને પૂર્ણવર્ગ બનાવવા માટે અંતિમ પદ = \\frac{(મધ્યમ પદ)^2}{4 × પ્રથમ પદ} = \\frac{36}{4} = 9 હોવું જોઈએ.\nસ્ટેપ 2: અહીં અચળ પદ 7 આપેલ છે, તેથી 9 બનાવવા માટે 9 - 7 = 2 ઉમેરવા પડે."
        },
        {
            id: "m_q02_14",
            questionText: "14) દ્વિઘાત સમીકરણને વધુમાં વધુ શૂન્ય (ઉકેલ) ________ છે.",
            options: ["1", "2", "3", "4"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: દ્વિઘાત સમીકરણની મહત્તમ ઘાત 2 હોય છે.\nસ્ટેપ 2: તેથી તેને વધુમાં વધુ 2 શૂન્ય (બીજ) હોય છે."
        },
        {
            id: "m_q02_15",
            questionText: "15) દ્વિઘાત સમીકરણ x^2 - 2x + 1 = 0 માટે x + \\frac{1}{x} નું મૂલ્ય ________ થાય. (March-2025)",
            options: ["-1", "1", "2", "-2"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: આપેલ સમીકરણ x^2 - 2x + 1 = 0 ⇒ (x - 1)^2 = 0 ⇒ x = 1 (અથવા x ≠ 0 વડે ભાગતાં x - 2 + \\frac{1}{x} = 0).\nસ્ટેપ 2: તેથી x + \\frac{1}{x} = 1 + \\frac{1}{1} = 2 થાય."
        },
        {
            id: "m_q02_16",
            questionText: "16) દ્વિઘાત સમીકરણ 3x^2 - 10x + m = 0 ના બીજ પરસ્પર વ્યસ્ત હોય, તો m = ________. (June-2026)",
            options: ["-3", "-\\frac{1}{3}", "\\frac{1}{3}", "3"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: ધારો કે બીજ α અને \\frac{1}{α} છે.\nસ્ટેપ 2: બીજનો ગુણાકાર α × \\frac{1}{α} = \\frac{c}{a} ⇒ 1 = \\frac{m}{3}.\nસ્ટેપ 3: તેથી m = 3."
        },
        {
            id: "m_q02_17",
            questionText: "17) દ્વિઘાત સમીકરણ 3x^2 - 4x + P = 0 નો વિવેચક 112 હોય, તો P = ________. (March-2026)",
            options: ["-8", "8", "32", "-32"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં a = 3, b = -4, c = P અને D = 112.\nસ્ટેપ 2: b^2 - 4ac = 112 ⇒ (-4)^2 - 4(3)(P) = 112.\nસ્ટેપ 3: 16 - 12P = 112 ⇒ -12P = 112 - 16 = 96.\nસ્ટેપ 4: P = \\frac{96}{-12} = -8."
        }
    ]
}

// From MathsPrashna03To04.kt
const mathsPrashna03Chapter: QuizChapter = {
    id: "maths_q03",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 3",
    title: "સમાંતર શ્રેણી",
    subtitle: "પ્રકરણ 5 • 14 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    questions: [
        {
            id: "m_q03_01",
            questionText: "1) જો 2, K, 26 એ કોઈ સમાંતર શ્રેણીના ક્રમિક પદો હોય, તો K = ________.",
            options: ["10", "12", "14", "20"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: સમાંતર શ્રેણીના ત્રણ ક્રમિક પદો a, b, c માટે b = \\frac{a + c}{2} હોય છે.\nસ્ટેપ 2: K = \\frac{2 + 26}{2} = \\frac{28}{2} = 14."
        },
        {
            id: "m_q03_02",
            questionText: "2) જો 2K + 1, 13, 5K - 3 એ કોઈ સમાંતર શ્રેણીના ક્રમિક પદો હોય, તો K = ________. (March-2026)",
            options: ["9", "4", "17", "13"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યમ પદનું બમણું = પ્રથમ પદ + ત્રીજું પદ, એટલે કે 2(13) = (2K + 1) + (5K - 3).\nસ્ટેપ 2: 26 = 7K - 2 ⇒ 7K = 28.\nસ્ટેપ 3: K = \\frac{28}{7} = 4."
        },
        {
            id: "m_q03_03",
            questionText: "3) સમાંતર શ્રેણીનું n મું પદ શોધવાનું સૂત્ર a_n = ________ છે.",
            options: ["a + (n - 1)d", "a - (n + 1)d", "a - (n - 1)d", "a + (n + 1)d"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રથમ પદ a અને સામાન્ય તફાવત d ધરાવતી સમાંતર શ્રેણીનું n મું પદ a_n = a + (n - 1)d થાય."
        },
        {
            id: "m_q03_04",
            questionText: "4) સમાંતર શ્રેણી માટે a = 7, d = 3 અને n = 8 હોય, તો a_n = ________.",
            options: ["25", "36", "18", "28"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: સૂત્ર a_n = a + (n - 1)d.\nસ્ટેપ 2: a_8 = 7 + (8 - 1)(3) = 7 + 7 × 3.\nસ્ટેપ 3: a_8 = 7 + 21 = 28."
        },
        {
            id: "m_q03_05",
            questionText: "5) 3 ના પ્રથમ પાંચ ગુણિતોનો સરવાળો ________ થાય.",
            options: ["45", "55", "65", "75"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 3 ના પ્રથમ પાંચ ગુણિતો 3, 6, 9, 12, 15 છે.\nસ્ટેપ 2: સરવાળો S_5 = \\frac{n}{2}[a + l] = \\frac{5}{2}(3 + 15) = \\frac{5 × 18}{2} = 5 × 9 = 45."
        },
        {
            id: "m_q03_06",
            questionText: "6) સમાંતર શ્રેણીના n પદોનો સરવાળો શોધવાનું સૂત્ર S_n = ________ છે.",
            options: [
                "\\frac{n}{2}[2a - (n + 1)d]",
                "\\frac{n}{2}[2a + (n - 1)d]",
                "\\frac{n}{2}[2a - (n - 1)d]",
                "\\frac{n}{2}[2a + (n + 1)d]"
            ],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમાંતર શ્રેણીના પ્રથમ n પદોનો સરવાળો શોધવાનું પ્રમાણિત સૂત્ર S_n = \\frac{n}{2}[2a + (n - 1)d] છે."
        },
        {
            id: "m_q03_07",
            questionText: "7) સમાંતર શ્રેણી -5, -1, 3, 7 નો સામાન્ય તફાવત d = ________.",
            options: ["6", "4", "-6", "-4"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સામાન્ય તફાવત d = a_2 - a_1.\nસ્ટેપ 2: d = -1 - (-5) = -1 + 5 = 4."
        },
        {
            id: "m_q03_08",
            questionText: "8) સમાંતર શ્રેણી 3, 5, 7, 9, ... માં પ્રથમ પદ a = ________ છે.",
            options: ["5", "2", "3", "7"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: આપેલ શ્રેણી 3, 5, 7, 9, ... ની શરૂઆત 3 થી થાય છે.\nસ્ટેપ 2: તેથી પ્રથમ પદ a = 3 છે."
        },
        {
            id: "m_q03_09",
            questionText: "9) સમાંતર શ્રેણી 10, 8, 6, 4, ... નો તફાવત ________ છે.",
            options: ["2", "-2", "18", "-18"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સામાન્ય તફાવત d = a_2 - a_1.\nસ્ટેપ 2: d = 8 - 10 = -2."
        },
        {
            id: "m_q03_10",
            questionText: "10) સમાંતર શ્રેણીના નિશ્ચિત પદોના સરવાળાનું સૂત્ર કોણે શોધ્યું?",
            options: ["કાર્લ ફ્રેડરિક ગાઉસ", "શ્રીધર આચાર્ય", "દ'કાર્ત", "બ્રહ્મગુપ્ત"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: જર્મન ગણિતશાસ્ત્રી કાર્લ ફ્રેડરિક ગાઉસે સમાંતર શ્રેણીના નિશ્ચિત પદોના સરવાળાનું સૂત્ર શોધ્યું હતું."
        },
        {
            id: "m_q03_11",
            questionText: "11) કોઈ સમાંતર શ્રેણી 5, x, 9, ... માં x = ________ થાય. (June-2026)",
            options: ["7", "12", "-12", "-7"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ક્રમિક પદો માટે x = \\frac{5 + 9}{2}.\nસ્ટેપ 2: x = \\frac{14}{2} = 7."
        },
        {
            id: "m_q03_12",
            questionText: "12) એક સમાંતર શ્રેણીમાં જો d = -4, a_7 = 4 હોય, તો તેનું પ્રથમ પદ a = ________. (March-2025)",
            options: ["6", "7", "20", "28"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: સૂત્ર a_7 = a + (7 - 1)d ⇒ a + 6d = 4.\nસ્ટેપ 2: a + 6(-4) = 4 ⇒ a - 24 = 4.\nસ્ટેપ 3: a = 4 + 24 = 28."
        },
        {
            id: "m_q03_13",
            questionText: "13) કોઈ સમાંતર શ્રેણી 4, 6, 8, 10, ... માટે સામાન્ય તફાવત ________ છે. (March-2024)",
            options: ["8", "2", "6", "12"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સામાન્ય તફાવત d = a_2 - a_1.\nસ્ટેપ 2: d = 6 - 4 = 2."
        },
        {
            id: "m_q03_14",
            questionText: "14) કોઈ પણ સમાંતર શ્રેણી માટે a_{k+1} - a_k = ________ (જ્યાં k પ્રાકૃતિક સંખ્યા છે.) (June-2025)",
            options: ["d", "2d", "0", "a_1"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમાંતર શ્રેણીમાં કોઈ પણ બે ક્રમિક પદો વચ્ચેનો તફાવત હંમેશા સામાન્ય તફાવત d જેટલો હોય છે.\nસ્ટેપ 2: તેથી a_{k+1} - a_k = d."
        }
    ]
}

const mathsPrashna04Chapter: QuizChapter = {
    id: "maths_q04",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 4",
    title: "યામ ભૂમિતિ",
    subtitle: "પ્રકરણ 7 • 20 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    questions: [
        {
            id: "m_q04_01",
            questionText: "1) બિંદુ (3, 4) નું ઉગમબિંદુથી અંતર ________ એકમ થાય.",
            options: ["2", "5", "25", "1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ઉગમબિંદુ (0, 0) થી બિંદુ (x, y) નું અંતર = \\sqrt{x^2 + y^2}.\nસ્ટેપ 2: \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5 એકમ."
        },
        {
            id: "m_q04_02",
            questionText: "2) બિંદુ (-6, 8) નું ઉગમબિંદુથી અંતર ________ એકમ થાય.",
            options: ["-14", "10", "25", "15"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-6)^2 + 8^2}.\nસ્ટેપ 2: = \\sqrt{36 + 64} = \\sqrt{100} = 10 એકમ."
        },
        {
            id: "m_q04_03",
            questionText: "3) બિંદુ (-5, -12) નું ઉગમબિંદુથી અંતર ________ એકમ થાય. (June-2025)",
            options: ["13", "10", "17", "15"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-5)^2 + (-12)^2}.\nસ્ટેપ 2: = \\sqrt{25 + 144} = \\sqrt{169} = 13 એકમ."
        },
        {
            id: "m_q04_04",
            questionText: "4) બિંદુ (x, y) નું ઉગમબિંદુથી અંતર ________ એકમ થાય.",
            options: ["\\sqrt{x^2 + y^2}", "x^2 + y^2", "x^2 - y^2", "\\sqrt{x^2 - y^2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અંતર સૂત્રથી (0, 0) અને (x, y) વચ્ચેનું અંતર = \\sqrt{(x - 0)^2 + (y - 0)^2} = \\sqrt{x^2 + y^2}."
        },
        {
            id: "m_q04_05",
            questionText: "5) બિંદુઓ (0, 5) અને (-5, 0) વચ્ચેનું અંતર ________ છે. (March-2025)",
            options: ["5\\sqrt{2}", "5", "10", "2\\sqrt{5}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-5 - 0)^2 + (0 - 5)^2}.\nસ્ટેપ 2: = \\sqrt{25 + 25} = \\sqrt{50} = \\sqrt{25 × 2} = 5\\sqrt{2}."
        },
        {
            id: "m_q04_06",
            questionText: "6) બિંદુઓ (0, 6) અને (0, -2) વચ્ચેનું અંતર ________ છે.",
            options: ["4", "6", "8", "10"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બંને બિંદુઓ y-અક્ષ પર છે.\nસ્ટેપ 2: અંતર = \\sqrt{(0 - 0)^2 + (6 - (-2))^2} = \\sqrt{0 + 8^2} = 8."
        },
        {
            id: "m_q04_07",
            questionText: "7) બિંદુઓ (0, 0) અને (6, 8) વચ્ચેનું અંતર ________ છે.",
            options: ["10", "14", "8", "6"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10."
        },
        {
            id: "m_q04_08",
            questionText: "8) બિંદુઓ (2, 3) અને (a, 0) વચ્ચેનું અંતર 3 હોય, તો a = ________.",
            options: ["2", "3", "5", "1"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અંતર સૂત્રથી (2 - a)^2 + (3 - 0)^2 = 3^2.\nસ્ટેપ 2: (2 - a)^2 + 9 = 9 ⇒ (2 - a)^2 = 0.\nસ્ટેપ 3: 2 - a = 0 ⇒ a = 2."
        },
        {
            id: "m_q04_09",
            questionText: "9) બિંદુઓ (0, 7) અને (0, -2) વચ્ચેનું અંતર ________ છે.",
            options: ["5", "9", "7", "2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(0 - 0)^2 + (7 - (-2))^2}.\nસ્ટેપ 2: = \\sqrt{0 + 9^2} = 9."
        },
        {
            id: "m_q04_10",
            questionText: "10) બિંદુઓ (12, 0) અને (0, 35) વચ્ચેનું અંતર ________ છે.",
            options: ["35", "39", "37", "32"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(12 - 0)^2 + (0 - 35)^2}.\nસ્ટેપ 2: = \\sqrt{144 + 1225} = \\sqrt{1369} = 37."
        },
        {
            id: "m_q04_11",
            questionText: "11) A(-1, 7) અને B(9, 7) હોય, તો \\bar{AB} નું મધ્યબિંદુ ________ છે.",
            options: ["(4, 7)", "(3, 9)", "(11, 14)", "(9, 7)"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: મધ્યબિંદુ સૂત્ર = (\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}).\nસ્ટેપ 2: = (\\frac{-1 + 9}{2}, \\frac{7 + 7}{2}) = (\\frac{8}{2}, \\frac{14}{2}) = (4, 7)."
        },
        {
            id: "m_q04_12",
            questionText: "12) A(5, -3) અને B(-3, 5) હોય, તો \\bar{AB} નું મધ્યબિંદુ ________ છે.",
            options: ["(4, 4)", "(1, 1)", "(2, 2)", "(3, 3)"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યબિંદુ = (\\frac{5 + (-3)}{2}, \\frac{-3 + 5}{2}).\nસ્ટેપ 2: = (\\frac{2}{2}, \\frac{2}{2}) = (1, 1)."
        },
        {
            id: "m_q04_13",
            questionText: "13) બિંદુ (6, 2) નું x-અક્ષથી લંબ અંતર ________ છે.",
            options: ["2", "6", "3", "1"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કોઈપણ બિંદુ (x, y) નું x-અક્ષથી લંબ અંતર = |y|.\nસ્ટેપ 2: અહીં y = 2 હોવાથી x-અક્ષથી લંબ અંતર 2 છે."
        },
        {
            id: "m_q04_14",
            questionText: "14) બિંદુ (-5, 3) નું y-અક્ષથી લંબ અંતર ________ છે.",
            options: ["-3", "-5", "3", "5"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: બિંદુ (x, y) નું y-અક્ષથી લંબ અંતર = |x| (અંતર ક્યારેય ઋણ ન હોય).\nસ્ટેપ 2: અહીં |-5| = 5 છે."
        },
        {
            id: "m_q04_15",
            questionText: "15) બિંદુ (5, -4) નું y-અક્ષથી લંબ અંતર ________ છે.",
            options: ["-4", "-5", "4", "5"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: બિંદુ (x, y) નું y-અક્ષથી લંબ અંતર = |x|.\nસ્ટેપ 2: અહીં |5| = 5 છે."
        },
        {
            id: "m_q04_16",
            questionText: "16) બિંદુ (-2, -3) નું y-અક્ષથી લંબ અંતર ________ છે.",
            options: ["-2", "2", "3", "5"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બિંદુ (-2, -3) નું y-અક્ષથી લંબ અંતર = |x| = |-2| = 2 છે (અંતર હંમેશા ધન હોય છે)."
        },
        {
            id: "m_q04_17",
            questionText: "17) M(a, b) નું ઉગમબિંદુ O(0, 0) થી અંતર ________ છે.",
            options: ["\\sqrt{a^2 + b^2}", "a^2 + b^2", "a^2 - b^2", "\\sqrt{a^2 - b^2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: O(0, 0) થી M(a, b) નું અંતર OM = \\sqrt{(a - 0)^2 + (b - 0)^2} = \\sqrt{a^2 + b^2}."
        },
        {
            id: "m_q04_18",
            questionText: "18) બિંદુ (-3, -4) નું ઉગમબિંદુથી અંતર ________ એકમ થાય. (June-2025)",
            options: ["\\sqrt{7}", "7", "-5", "5"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-3)^2 + (-4)^2}.\nસ્ટેપ 2: = \\sqrt{9 + 16} = \\sqrt{25} = 5 એકમ."
        },
        {
            id: "m_q04_19",
            questionText: "19) બિંદુઓ (2, -1) અને (-1, -5) વચ્ચેનું અંતર ________ એકમ છે. (March-2025)",
            options: ["15", "5", "25", "41"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-1 - 2)^2 + (-5 - (-1))^2}.\nસ્ટેપ 2: = \\sqrt{(-3)^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5 એકમ."
        },
        {
            id: "m_q04_20",
            questionText: "20) બિંદુ (-3, 5) નું ઉગમબિંદુથી અંતર ________ એકમ થાય. (March-2026)",
            options: ["\\sqrt{7}", "\\sqrt{14}", "\\sqrt{34}", "\\sqrt{2}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: અંતર = \\sqrt{(-3)^2 + 5^2}.\nસ્ટેપ 2: = \\sqrt{9 + 25} = \\sqrt{34} એકમ."
        }
    ]
}

// From MathsPrashna05Part1.kt
const mathsPrashna05QuestionsPart1: QuizQuestion[] = [
    {
        id: "m_q05_01",
        questionText: "1) cos 0° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: ત્રિકોણમિતીય કોષ્ટક મુજબ 0° ખૂણા માટે cos 0° ની કિંમત 1 થાય છે."
    },
    {
        id: "m_q05_02",
        questionText: "2) sin 0° = ________.",
        options: ["-1", "0", "1", "અવ્યાખ્યાયિત"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: ત્રિકોણમિતીય કોષ્ટક મુજબ sin 0° ની કિંમત 0 થાય છે."
    },
    {
        id: "m_q05_03",
        questionText: "3) tan 0° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: tan 0° = \\frac{sin 0°}{cos 0°} = \\frac{0}{1} = 0."
    },
    {
        id: "m_q05_04",
        questionText: "4) cot 0° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cot 0° = \\frac{cos 0°}{sin 0°} = \\frac{1}{0}.\nસ્ટેપ 2: શૂન્ય વડે ભાગાકાર શક્ય ન હોવાથી cot 0° અવ્યાખ્યાયિત છે."
    },
    {
        id: "m_q05_05",
        questionText: "5) sec 0° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: sec 0° = \\frac{1}{cos 0°} = \\frac{1}{1} = 1."
    },
    {
        id: "m_q05_06",
        questionText: "6) cosec 0° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cosec 0° = \\frac{1}{sin 0°} = \\frac{1}{0}, જે અવ્યાખ્યાયિત છે."
    },
    {
        id: "m_q05_07",
        questionText: "7) cos 90° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: ત્રિકોણમિતીય કોષ્ટક મુજબ cos 90° = 0 થાય છે."
    },
    {
        id: "m_q05_08",
        questionText: "8) sin 90° = ________.",
        options: ["-1", "0", "1", "અવ્યાખ્યાયિત"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: ત્રિકોણમિતીય કોષ્ટક મુજબ sin 90° = 1 થાય છે."
    },
    {
        id: "m_q05_09",
        questionText: "9) tan 90° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: tan 90° = \\frac{sin 90°}{cos 90°} = \\frac{1}{0}, તેથી અવ્યાખ્યાયિત છે."
    },
    {
        id: "m_q05_10",
        questionText: "10) cot 90° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: cot 90° = \\frac{cos 90°}{sin 90°} = \\frac{0}{1} = 0."
    },
    {
        id: "m_q05_11",
        questionText: "11) sec 90° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: sec 90° = \\frac{1}{cos 90°} = \\frac{1}{0}, તેથી અવ્યાખ્યાયિત છે."
    },
    {
        id: "m_q05_12",
        questionText: "12) cosec 90° = ________.",
        options: ["1", "0", "-1", "અવ્યાખ્યાયિત"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: cosec 90° = \\frac{1}{sin 90°} = \\frac{1}{1} = 1."
    },
    {
        id: "m_q05_13",
        questionText: "13) sin 30° = ________.",
        options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: પ્રમાણિત ત્રિકોણમિતીય કોષ્ટક મુજબ sin 30° = \\frac{1}{2} થાય છે."
    },
    {
        id: "m_q05_14",
        questionText: "14) sin 45° = ________.",
        options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: પ્રમાણિત ત્રિકોણમિતીય કોષ્ટક મુજબ sin 45° = \\frac{1}{\\sqrt{2}} થાય છે."
    },
    {
        id: "m_q05_15",
        questionText: "15) sin 60° = ________.",
        options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: પ્રમાણિત ત્રિકોણમિતીય કોષ્ટક મુજબ sin 60° = \\frac{\\sqrt{3}}{2} થાય છે."
    },
    {
        id: "m_q05_16",
        questionText: "16) sin^2 30° = ________. (March-2026)",
        options: ["\\frac{1}{2}", "1", "\\frac{\\sqrt{3}}{2}", "\\frac{1}{4}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: sin 30° = \\frac{1}{2}.\nસ્ટેપ 2: sin^2 30° = (\\frac{1}{2})^2 = \\frac{1}{4}."
    },
    {
        id: "m_q05_17",
        questionText: "17) sin^2 45° = ________.",
        options: ["\\frac{1}{\\sqrt{2}}", "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: sin 45° = \\frac{1}{\\sqrt{2}}.\nસ્ટેપ 2: sin^2 45° = (\\frac{1}{\\sqrt{2}})^2 = \\frac{1}{2}."
    },
    {
        id: "m_q05_18",
        questionText: "18) sin^2 60° = ________.",
        options: ["\\frac{1}{\\sqrt{2}}", "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", "\\frac{3}{4}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: sin 60° = \\frac{\\sqrt{3}}{2}.\nસ્ટેપ 2: sin^2 60° = (\\frac{\\sqrt{3}}{2})^2 = \\frac{3}{4}."
    },
    {
        id: "m_q05_19",
        questionText: "19) cos^2 30° = ________.",
        options: ["\\frac{1}{\\sqrt{2}}", "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", "\\frac{3}{4}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cos 30° = \\frac{\\sqrt{3}}{2}.\nસ્ટેપ 2: cos^2 30° = (\\frac{\\sqrt{3}}{2})^2 = \\frac{3}{4}."
    },
    {
        id: "m_q05_20",
        questionText: "20) cos^2 45° = ________.",
        options: ["\\frac{1}{\\sqrt{2}}", "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: cos 45° = \\frac{1}{\\sqrt{2}}.\nસ્ટેપ 2: cos^2 45° = (\\frac{1}{\\sqrt{2}})^2 = \\frac{1}{2}."
    },
    {
        id: "m_q05_21",
        questionText: "21) cos^2 60° = ________.",
        options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{\\sqrt{3}}{2}", "\\frac{2}{\\sqrt{3}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: cos 60° = \\frac{1}{2}.\nસ્ટેપ 2: cos^2 60° = (\\frac{1}{2})^2 = \\frac{1}{4}."
    },
    {
        id: "m_q05_22",
        questionText: "22) tan 30° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: tan 30° = \\frac{sin 30°}{cos 30°} = \\frac{\\frac{1}{2}}{\\frac{\\sqrt{3}}{2}} = \\frac{1}{\\sqrt{3}}."
    },
    {
        id: "m_q05_23",
        questionText: "23) tan 45° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: tan 45° = \\frac{sin 45°}{cos 45°} = 1."
    },
    {
        id: "m_q05_24",
        questionText: "24) tan 60° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: tan 60° = \\frac{sin 60°}{cos 60°} = \\frac{\\frac{\\sqrt{3}}{2}}{\\frac{1}{2}} = \\sqrt{3}."
    },
    {
        id: "m_q05_25",
        questionText: "25) tan^2 30° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{3}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: tan 30° = \\frac{1}{\\sqrt{3}}.\nસ્ટેપ 2: tan^2 30° = (\\frac{1}{\\sqrt{3}})^2 = \\frac{1}{3}."
    },
    {
        id: "m_q05_26",
        questionText: "26) tan^2 45° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: tan 45° = 1.\nસ્ટેપ 2: tan^2 45° = (1)^2 = 1."
    }
]

// From MathsPrashna05Part2.kt
const mathsPrashna05QuestionsPart2: QuizQuestion[] = [
    {
        id: "m_q05_27",
        questionText: "27) tan^2 60° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "3"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: tan 60° = \\sqrt{3}.\nસ્ટેપ 2: tan^2 60° = (\\sqrt{3})^2 = 3."
    },
    {
        id: "m_q05_28",
        questionText: "28) cot 30° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: cot 30° = \\frac{1}{tan 30°} = \\frac{1}{\\frac{1}{\\sqrt{3}}} = \\sqrt{3}."
    },
    {
        id: "m_q05_29",
        questionText: "29) cot 45° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: cot 45° = \\frac{1}{tan 45°} = \\frac{1}{1} = 1."
    },
    {
        id: "m_q05_30",
        questionText: "30) cot 60° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{\\sqrt{2}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: cot 60° = \\frac{1}{tan 60°} = \\frac{1}{\\sqrt{3}}."
    },
    {
        id: "m_q05_31",
        questionText: "31) cot^2 30° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "3"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cot 30° = \\sqrt{3}.\nસ્ટેપ 2: cot^2 30° = (\\sqrt{3})^2 = 3."
    },
    {
        id: "m_q05_32",
        questionText: "32) cot^2 45° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: cot 45° = 1.\nસ્ટેપ 2: cot^2 45° = (1)^2 = 1."
    },
    {
        id: "m_q05_33",
        questionText: "33) cot^2 60° = ________.",
        options: ["\\sqrt{3}", "\\frac{1}{\\sqrt{3}}", "1", "\\frac{1}{3}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cot 60° = \\frac{1}{\\sqrt{3}}.\nસ્ટેપ 2: cot^2 60° = (\\frac{1}{\\sqrt{3}})^2 = \\frac{1}{3}."
    },
    {
        id: "m_q05_34",
        questionText: "34) sec 30° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: sec 30° = \\frac{1}{cos 30°} = \\frac{1}{\\frac{\\sqrt{3}}{2}} = \\frac{2}{\\sqrt{3}}."
    },
    {
        id: "m_q05_35",
        questionText: "35) sec 45° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: sec 45° = \\frac{1}{cos 45°} = \\frac{1}{\\frac{1}{\\sqrt{2}}} = \\sqrt{2}."
    },
    {
        id: "m_q05_36",
        questionText: "36) sec 60° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: sec 60° = \\frac{1}{cos 60°} = \\frac{1}{\\frac{1}{2}} = 2."
    },
    {
        id: "m_q05_37",
        questionText: "37) sec^2 30° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{4}{3}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: sec 30° = \\frac{2}{\\sqrt{3}}.\nસ્ટેપ 2: sec^2 30° = (\\frac{2}{\\sqrt{3}})^2 = \\frac{4}{3}."
    },
    {
        id: "m_q05_38",
        questionText: "38) sec^2 45° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{4}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: sec 45° = \\sqrt{2}.\nસ્ટેપ 2: sec^2 45° = (\\sqrt{2})^2 = 2."
    },
    {
        id: "m_q05_39",
        questionText: "39) sec^2 60° = ________.",
        options: ["2", "\\frac{2}{\\sqrt{3}}", "4", "\\frac{4}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: sec 60° = 2.\nસ્ટેપ 2: sec^2 60° = (2)^2 = 4."
    },
    {
        id: "m_q05_40",
        questionText: "40) cosec 30° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: cosec 30° = \\frac{1}{sin 30°} = \\frac{1}{\\frac{1}{2}} = 2."
    },
    {
        id: "m_q05_41",
        questionText: "41) cosec 45° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: cosec 45° = \\frac{1}{sin 45°} = \\frac{1}{\\frac{1}{\\sqrt{2}}} = \\sqrt{2}."
    },
    {
        id: "m_q05_42",
        questionText: "42) cosec 60° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{3}{\\sqrt{2}}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: cosec 60° = \\frac{1}{sin 60°} = \\frac{1}{\\frac{\\sqrt{3}}{2}} = \\frac{2}{\\sqrt{3}}."
    },
    {
        id: "m_q05_43",
        questionText: "43) cosec^2 30° = ________.",
        options: ["2", "\\frac{2}{\\sqrt{3}}", "4", "\\frac{4}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: cosec 30° = 2.\nસ્ટેપ 2: cosec^2 30° = (2)^2 = 4."
    },
    {
        id: "m_q05_44",
        questionText: "44) cosec^2 45° = ________.",
        options: ["\\sqrt{2}", "\\frac{2}{\\sqrt{3}}", "2", "\\frac{4}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: cosec 45° = \\sqrt{2}.\nસ્ટેપ 2: cosec^2 45° = (\\sqrt{2})^2 = 2."
    },
    {
        id: "m_q05_45",
        questionText: "45) tan θ · cot θ = ________.",
        options: ["1", "0", "-1", "2"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: cot θ = \\frac{1}{tan θ} હોવાથી tan θ · cot θ = tan θ × \\frac{1}{tan θ} = 1."
    },
    {
        id: "m_q05_46",
        questionText: "46) cos^2 A + sin^2 A = ________.",
        options: ["0", "-1", "1", "2"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: મૂળભૂત ત્રિકોણમિતીય નિત્યસમ: sin^2 A + cos^2 A = 1."
    },
    {
        id: "m_q05_47",
        questionText: "47) sec^2 A - tan^2 A = ________. (March-2024, June-2026)",
        options: ["0", "-1", "1", "2"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: નિત્યસમ 1 + tan^2 A = sec^2 A પરથી sec^2 A - tan^2 A = 1."
    },
    {
        id: "m_q05_48",
        questionText: "48) 1 + tan^2 A = ________.",
        options: ["cos^2 A", "sec^2 A", "cosec^2 A", "cot^2 A"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: પ્રમાણિત ત્રિકોણમિતીય નિત્યસમ 1 + tan^2 A = sec^2 A."
    },
    {
        id: "m_q05_49",
        questionText: "49) cosec^2 A - cot^2 A = ________.",
        options: ["0", "-1", "1", "2"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: નિત્યસમ 1 + cot^2 A = cosec^2 A પરથી cosec^2 A - cot^2 A = 1."
    },
    {
        id: "m_q05_50",
        questionText: "50) cot^2 A + 1 = ________.",
        options: ["cos^2 A", "sec^2 A", "cosec^2 A", "cot^2 A"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: પ્રમાણિત ત્રિકોણમિતીય નિત્યસમ cot^2 A + 1 = cosec^2 A."
    },
    {
        id: "m_q05_51",
        questionText: "51) જો sin^2 θ = \\frac{1}{2} છે, તો tan^2 θ નું માપ ________ થાય. (March-2025)",
        options: ["\\frac{1}{\\sqrt{3}}", "\\sqrt{3}", "0", "1"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: cos^2 θ = 1 - sin^2 θ = 1 - \\frac{1}{2} = \\frac{1}{2}.\nસ્ટેપ 2: tan^2 θ = \\frac{sin^2 θ}{cos^2 θ} = \\frac{\\frac{1}{2}}{\\frac{1}{2}} = 1.\nસ્ટેપ 3: અથવા sin θ = \\frac{1}{\\sqrt{2}} ⇒ θ = 45° ⇒ tan^2 45° = 1."
    },
    {
        id: "m_q05_52",
        questionText: "52) 1 - sec^2 60° = ________. (June-2025)",
        options: ["3", "-3", "tan^2 60°", "-1"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: sec 60° = 2 હોવાથી sec^2 60° = 4 થાય.\nસ્ટેપ 2: 1 - sec^2 60° = 1 - 4 = -3 (તેમજ 1 - sec^2 60° = -tan^2 60° = -3)."
    }
]

const mathsPrashna05Chapter: QuizChapter = {
    id: "maths_q05",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 5",
    title: "ત્રિકોણમિતિનો પરિચય",
    subtitle: "પ્રકરણ 8 • 52 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    questions: [...mathsPrashna05QuestionsPart1, ...mathsPrashna05QuestionsPart2]
}

// From MathsPrashna06To07.kt
const mathsPrashna06Chapter: QuizChapter = {
    id: "maths_q06",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 6",
    title: "આંકડાશાસ્ત્ર (વિકલ્પો)",
    subtitle: "પ્રકરણ 13 • 18 બહુવિકલ્પ પ્રશ્નો (MCQ)",
    questionTypeLabel: "MCQ",
    questions: [
        {
            id: "m_q06_01",
            questionText: "1) 5, 17, 13, 20, 5, 14, 13, 5 નો બહુલક (Z) ________ છે.",
            options: ["20", "13", "5", "15"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: આપેલ અવલોકનો: 5, 17, 13, 20, 5, 14, 13, 5.\nસ્ટેપ 2: અહીં 5 સૌથી વધુ 3 વખત પુનરાવર્તન પામે છે.\nસ્ટેપ 3: તેથી બહુલક Z = 5 છે."
        },
        {
            id: "m_q06_02",
            questionText: "2) કોઈ માહિતી માટે \\bar{x} = 25 અને Z = 25 હોય, તો M = ________. (March-2024)",
            options: ["25", "-25", "5", "-5"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: આનુભવિક સૂત્ર Z = 3M - 2\\bar{x}.\nસ્ટેપ 2: 25 = 3M - 2(25) ⇒ 25 = 3M - 50.\nસ્ટેપ 3: 3M = 75 ⇒ M = \\frac{75}{3} = 25."
        },
        {
            id: "m_q06_03",
            questionText: "3) કોઈ માહિતી માટે \\bar{x} = 10 અને Z = 10 હોય, તો M = ________.",
            options: ["10", "-10", "15", "-5"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સૂત્ર Z = 3M - 2\\bar{x} માં \\bar{x} = 10 અને Z = 10 મૂકતાં.\nસ્ટેપ 2: 10 = 3M - 2(10) ⇒ 10 + 20 = 3M.\nસ્ટેપ 3: M = \\frac{30}{3} = 10."
        },
        {
            id: "m_q06_04",
            questionText: "4) કોઈ માહિતી માટે \\bar{x} = 15 અને Z = 15 હોય, તો M = ________.",
            options: ["10", "-10", "15", "-15"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: Z = 3M - 2\\bar{x} ⇒ 15 = 3M - 2(15).\nસ્ટેપ 2: 15 + 30 = 3M ⇒ 3M = 45.\nસ્ટેપ 3: M = \\frac{45}{3} = 15."
        },
        {
            id: "m_q06_05",
            questionText: "5) કોઈ માહિતી માટે \\bar{x} = 35 અને Z = 35 હોય, તો M = ________.",
            options: ["10", "25", "35", "15"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: જ્યારે મધ્યક (\\bar{x}) અને બહુલક (Z) સમાન હોય ત્યારે મધ્યસ્થ (M) પણ તેટલો જ હોય છે.\nસ્ટેપ 2: 35 = 3M - 2(35) ⇒ 3M = 105 ⇒ M = 35."
        },
        {
            id: "m_q06_06",
            questionText: "6) કોઈ માહિતી માટે \\bar{x} = 26 અને Z = 20 હોય, તો M = ________.",
            options: ["24", "20", "22", "28"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સૂત્ર Z = 3M - 2\\bar{x}.\nસ્ટેપ 2: 20 = 3M - 2(26) ⇒ 20 = 3M - 52.\nસ્ટેપ 3: 3M = 20 + 52 = 72 ⇒ M = \\frac{72}{3} = 24."
        },
        {
            id: "m_q06_07",
            questionText: "7) કોઈ માહિતી માટે \\bar{x} = 10 અને M = 15 હોય, તો Z = ________.",
            options: ["5", "10", "15", "25"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: સૂત્ર Z = 3M - 2\\bar{x}.\nસ્ટેપ 2: Z = 3(15) - 2(10) = 45 - 20.\nસ્ટેપ 3: તેથી Z = 25."
        },
        {
            id: "m_q06_08",
            questionText: "8) કોઈ માહિતી માટે \\bar{x} = 36 અને M = 26 હોય, તો Z = ________.",
            options: ["5", "3", "4", "6"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: સૂત્ર Z = 3M - 2\\bar{x}.\nસ્ટેપ 2: Z = 3(26) - 2(36) = 78 - 72.\nસ્ટેપ 3: તેથી Z = 6."
        },
        {
            id: "m_q06_09",
            questionText: "9) કોઈ માહિતી માટે \\bar{x} = 20 અને M = 30 હોય, તો Z = ________.",
            options: ["30", "45", "50", "55"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: સૂત્ર Z = 3M - 2\\bar{x}.\nસ્ટેપ 2: Z = 3(30) - 2(20) = 90 - 40.\nસ્ટેપ 3: તેથી Z = 50."
        },
        {
            id: "m_q06_10",
            questionText: "10) એક માહિતી માટે \\bar{x} = 15, Σf_id_i = 0 અને n = 100 હોય, તો ધારેલો મધ્યક a = ________ થાય.",
            options: ["15", "0", "30", "25"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ધારેલા મધ્યકનું સૂત્ર \\bar{x} = a + \\frac{Σf_id_i}{n}.\nસ્ટેપ 2: 15 = a + \\frac{0}{100} ⇒ 15 = a + 0.\nસ્ટેપ 3: તેથી a = 15 થાય."
        },
        {
            id: "m_q06_11",
            questionText: "11) પ્રથમ n પ્રાકૃતિક સંખ્યાઓનો મધ્યક ________ થાય.",
            options: ["\\frac{n}{2}", "\\frac{n + 1}{2}", "\\frac{n + 1}{n}", "n"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ n પ્રાકૃતિક સંખ્યાઓ 1, 2, 3, ..., n નો સરવાળો = \\frac{n(n + 1)}{2}.\nસ્ટેપ 2: મધ્યક = \\frac{કુલ સરવાળો}{n} = \\frac{n(n + 1)}{2n} = \\frac{n + 1}{2}."
        },
        {
            id: "m_q06_12",
            questionText: "12) મધ્યકના સૂત્ર \\bar{x} = a + \\frac{Σf_iu_i}{Σf_i} × h માં દરેક i માટે u_i = ________ થાય.",
            options: ["\\frac{x_i - a}{h}", "x_i - a", "x_i - h", "x_i - f"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પદ-વિચલનની રીતમાં વિચલન d_i = x_i - a ને વર્ગલંબાઈ h વડે ભાગવામાં આવે છે.\nસ્ટેપ 2: તેથી u_i = \\frac{x_i - a}{h} થાય."
        },
        {
            id: "m_q06_13",
            questionText: "13) Σf_ix_i = 300 અને Σf_i = 30 હોય, તો મધ્યક (\\bar{x}) = ________.",
            options: ["10", "270", "30", "100"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સાદા મધ્યકનું સૂત્ર \\bar{x} = \\frac{Σf_ix_i}{Σf_i}.\nસ્ટેપ 2: \\bar{x} = \\frac{300}{30} = 10."
        },
        {
            id: "m_q06_14",
            questionText: "14) જો માહિતીનો મધ્યક અને મધ્યસ્થ 28.2 અને 30.5 હોય, તો બહુલક શોધો.",
            options: ["27.5", "45.1", "23.6", "35.1"],
            correctIndex: 3,
            explanation: "સ્ટેપ 1: અહીં \\bar{x} = 28.2 અને M = 30.5 છે.\nસ્ટેપ 2: Z = 3M - 2\\bar{x} = 3(30.5) - 2(28.2).\nસ્ટેપ 3: Z = 91.5 - 56.4 = 35.1."
        },
        {
            id: "m_q06_15",
            questionText: "15) જો કોઈ માહિતી માટે મધ્યક = \\bar{x}, બહુલક = z અને મધ્યસ્થ = M હોય, તો z - \\bar{x} = ________ (M - \\bar{x}). (June-2025)",
            options: ["3", "2", "-3", "-2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: આનુભવિક સૂત્ર: z = 3M - 2\\bar{x}.\nસ્ટેપ 2: બંને બાજુથી \\bar{x} બાદ કરતાં: z - \\bar{x} = 3M - 3\\bar{x}.\nસ્ટેપ 3: 3 સામાન્ય લેતાં z - \\bar{x} = 3(M - \\bar{x}), તેથી જવાબ 3 છે."
        },
        {
            id: "m_q06_16",
            questionText: "16) કોઈ અવલોકનોનો મધ્યક અને મધ્યસ્થ અનુક્રમે 21 અને 23 છે, તો તે અવલોકનોનો બહુલક ________ થાય. (March-2025)",
            options: ["27", "22", "17", "23"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\bar{x} = 21 અને M = 23 આપેલ છે.\nસ્ટેપ 2: Z = 3M - 2\\bar{x} = 3(23) - 2(21).\nસ્ટેપ 3: Z = 69 - 42 = 27."
        },
        {
            id: "m_q06_17",
            questionText: "17) કોઈ માહિતી માટે મધ્યસ્થ (m) = 12 અને મધ્યક (\\bar{x}) = 11 હોય, તો બહુલક (z) = ________ થાય. (June-2026)",
            options: ["-14", "14", "12", "11"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: z = 3m - 2\\bar{x}.\nસ્ટેપ 2: z = 3(12) - 2(11) = 36 - 22.\nસ્ટેપ 3: તેથી z = 14 થાય."
        },
        {
            id: "m_q06_18",
            questionText: "18) જો કોઈ જૂથબદ્ધ ડેટા માટે m - \\bar{x} = 2 અને m + \\bar{x} = 12 હોય, તો z = ________. (March-2026)",
            options: ["1", "7", "11", "32"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બંને સમીકરણનો સરવાળો: (m - \\bar{x}) + (m + \\bar{x}) = 2 + 12 ⇒ 2m = 14 ⇒ m = 7.\nસ્ટેપ 2: m + \\bar{x} = 12 માં m = 7 મૂકતાં \\bar{x} = 12 - 7 = 5.\nસ્ટેપ 3: z = 3m - 2\\bar{x} = 3(7) - 2(5) = 21 - 10 = 11."
        }
    ]
}

const mathsPrashna07Chapter: QuizChapter = {
    id: "maths_q07",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 7",
    title: "વાસ્તવિક સંખ્યાઓ",
    subtitle: "પ્રકરણ 1 • 18 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q07_01",
            questionText: "1) 3 + 2\\sqrt{5} એ ________ સંખ્યા છે. (March-2024)",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં √5 નું પૂર્ણ વર્ગમૂળ નીકળતું નથી, તેથી \\sqrt{5} અસંમેય છે.\nસ્ટેપ 2: સંમેય સંખ્યા 3 અને અસંમેય સંખ્યા 2\\sqrt{5} નો સરવાળો હંમેશા અસંમેય સંખ્યા થાય."
        },
        {
            id: "m_q07_02",
            questionText: "2) 6 + \\sqrt{2} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\sqrt{2} અસંમેય સંખ્યા છે.\nસ્ટેપ 2: સંમેય (6) અને અસંમેય (\\sqrt{2}) નો સરવાળો અસંમેય સંખ્યા થાય."
        },
        {
            id: "m_q07_03",
            questionText: "3) 5 - \\sqrt{3} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\sqrt{3} અસંમેય સંખ્યા છે.\nસ્ટેપ 2: સંમેય અને અસંમેય સંખ્યાની બાદબાકી હંમેશા અસંમેય સંખ્યા મળે."
        },
        {
            id: "m_q07_04",
            questionText: "4) 7\\sqrt{5} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શૂન્યેતર સંમેય સંખ્યા 7 અને અસંમેય સંખ્યા \\sqrt{5} નો ગુણાકાર હંમેશા અસંમેય થાય."
        },
        {
            id: "m_q07_05",
            questionText: "5) 3\\sqrt{2} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શૂન્યેતર સંમેય સંખ્યા 3 અને અસંમેય સંખ્યા \\sqrt{2} નો ગુણાકાર અસંમેય છે."
        },
        {
            id: "m_q07_06",
            questionText: "6) π એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: π ની દશાંશ અભિવ્યક્તિ અનંત અને અનાવૃત (3.14159...) છે.\nસ્ટેપ 2: તેથી π એ અસંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_07",
            questionText: "7) \\sqrt{2} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 2 પૂર્ણવર્ગ સંખ્યા ન હોવાથી \\sqrt{2} ને \\frac{p}{q} સ્વરૂપમાં દર્શાવી શકાય નહીં.\nસ્ટેપ 2: તેથી \\sqrt{2} અસંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_08",
            questionText: "8) \\sqrt{5} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 5 અવિભાજ્ય સંખ્યા હોવાથી તેનું વર્ગમૂળ \\sqrt{5} અસંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_09",
            questionText: "9) \\sqrt{81} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 81 એ પૂર્ણવર્ગ સંખ્યા છે, \\sqrt{81} = 9 = \\frac{9}{1}.\nસ્ટેપ 2: તેથી તે સંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_10",
            questionText: "10) \\sqrt{4} + 3 એ ________ સંખ્યા છે.",
            options: ["અસંમેય", "સંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\sqrt{4} = 2 થાય.\nસ્ટેપ 2: 2 + 3 = 5, જે સંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_11",
            questionText: "11) \\sqrt{9} + 5 એ ________ સંખ્યા છે.",
            options: ["અસંમેય", "સંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\sqrt{9} = 3 થાય.\nસ્ટેપ 2: 3 + 5 = 8, જે સંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_12",
            questionText: "12) 3 + \\sqrt{16} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\sqrt{16} = 4 થાય.\nસ્ટેપ 2: 3 + 4 = 7, જે સંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_13",
            questionText: "13) (\\sqrt{2} - \\sqrt{3})(\\sqrt{2} + \\sqrt{3}) એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: નિત્યસમ (a - b)(a + b) = a^2 - b^2 વાપરતાં.\nસ્ટેપ 2: (\\sqrt{2})^2 - (\\sqrt{3})^2 = 2 - 3 = -1.\nસ્ટેપ 3: -1 એ ઋણપૂર્ણાંક સંખ્યા છે."
        },
        {
            id: "m_q07_14",
            questionText: "14) \\frac{1}{\\sqrt{2}} એ ________ સંખ્યા છે.",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શૂન્યેતર સંમેય સંખ્યા 1 અને અસંમેય સંખ્યા \\sqrt{2} નો ભાગાકાર હંમેશા અસંમેય થાય."
        },
        {
            id: "m_q07_15",
            questionText: "15) \\sqrt{7} એ ________ સંખ્યા છે. (March-2026)",
            options: ["સંમેય", "અસંમેય", "પૂર્ણ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 7 અવિભાજ્ય હોવાથી તેનું વર્ગમૂળ પૂર્ણાંક મળતું નથી.\nસ્ટેપ 2: તેથી \\sqrt{7} અસંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_16",
            questionText: "16) (3 + \\sqrt{23}) - \\sqrt{23} એ ________ સંખ્યા છે. (June-2026)",
            options: ["સંમેય", "અસંમેય", "ઋણપૂર્ણાંક"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કૌંસ ખોલતાં 3 + \\sqrt{23} - \\sqrt{23}.\nસ્ટેપ 2: +\\sqrt{23} અને -\\sqrt{23} રદ થતાં = 3 મળે, જે સંમેય સંખ્યા છે."
        },
        {
            id: "m_q07_17",
            questionText: "17) જો 1080 = 2^x × 3^y × 5 હોય, તો x - y = ________. (March-2025)",
            options: ["2", "0", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 1080 ના અવિભાજ્ય અવયવ: 1080 = 8 × 27 × 5 = 2^3 × 3^3 × 5.\nસ્ટેપ 2: સરખાવતાં x = 3 અને y = 3.\nસ્ટેપ 3: x - y = 3 - 3 = 0."
        },
        {
            id: "m_q07_18",
            questionText: "18) ગુ.સા.અ.(11, 13) = ________. (June-2025)",
            options: ["1", "143", "2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 11 અને 13 બંને અવિભાજ્ય સંખ્યાઓ છે.\nસ્ટેપ 2: બે અવિભાજ્ય સંખ્યાઓનો સામાન્ય અવયવ માત્ર 1 હોવાથી ગુ.સા.અ.(11, 13) = 1."
        }
    ]
}

// From MathsPrashna08To09.kt
const mathsPrashna08Chapter: QuizChapter = {
    id: "maths_q08",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 8",
    title: "બહુપદીઓ",
    subtitle: "પ્રકરણ 2 • 28 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q08_01",
            questionText: "1) જો α અને β એ દ્વિઘાત બહુપદી ax^2 + bx + c = 0, (a ≠ 0) ના શૂન્ય હોય, તો α + β = ________ થાય.",
            options: ["\\frac{b}{a}", "-\\frac{b}{a}", "\\frac{c}{a}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: દ્વિઘાત બહુપદી P(x) = ax^2 + bx + c ના શૂન્યોનો સરવાળો α + β = \\frac{-(x નો સહગુણક)}{x^2 નો સહગુણક} = -\\frac{b}{a}."
        },
        {
            id: "m_q08_02",
            questionText: "2) જો α અને β એ દ્વિઘાત બહુપદી ax^2 + bx + c = 0, (a ≠ 0) ના શૂન્ય હોય, તો αβ = ________ થાય. (June-2025)",
            options: ["\\frac{b}{a}", "-\\frac{b}{a}", "\\frac{c}{a}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: દ્વિઘાત બહુપદીના શૂન્યોનો ગુણાકાર αβ = \\frac{અચળ પદ}{x^2 નો સહગુણક} = \\frac{c}{a}."
        },
        {
            id: "m_q08_03",
            questionText: "3) x^2 - 8x + 12 ના શૂન્યની સંખ્યા ________ મળે.",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: x^2 - 8x + 12 = (x - 6)(x - 2) = 0.\nસ્ટેપ 2: તેના બે વાસ્તવિક શૂન્યો 6 અને 2 મળે છે, તેથી સંખ્યા 2 છે."
        },
        {
            id: "m_q08_04",
            questionText: "4) P(x) = x^3 - x ના શૂન્યની સંખ્યા ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: P(x) = x(x^2 - 1) = x(x - 1)(x + 1) = 0.\nસ્ટેપ 2: તેથી x = 0, 1, -1 એમ કુલ 3 શૂન્યો મળે છે."
        },
        {
            id: "m_q08_05",
            questionText: "5) \\sqrt{3}x + 5 એ ________ બહુપદી છે.",
            options: ["સુરેખ", "દ્વિઘાત", "ત્રિઘાત"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બહુપદી \\sqrt{3}x + 5 માં ચલ x ની મહત્તમ ઘાત 1 છે.\nસ્ટેપ 2: 1 ઘાતવાળી બહુપદીને સુરેખ બહુપદી કહેવાય."
        },
        {
            id: "m_q08_06",
            questionText: "6) દ્વિઘાત બહુપદી P(x) = x^2 + x ના વાસ્તવિક શૂન્ય ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: P(x) = x(x + 1) = 0 ⇒ x = 0 અથવા x = -1.\nસ્ટેપ 2: તેથી 2 વાસ્તવિક શૂન્ય મળે છે."
        },
        {
            id: "m_q08_07",
            questionText: "7) P(x) = x^3 + x ના શૂન્યની સંખ્યા ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: P(x) = x^3 + x એ 3 ઘાતવાળી ત્રિઘાત બહુપદી છે.\nસ્ટેપ 2: ઘાત 3 હોવાથી બોર્ડની ચાવી મુજબ શૂન્યની કુલ સંખ્યા (કાલ્પનિક સહિત) 3 ગણવામાં આવે છે (વાસ્તવિક શૂન્ય માત્ર 0 છે)."
        },
        {
            id: "m_q08_08",
            questionText: "8) P(x) = x^3 + 2x^2 ના શૂન્યની સંખ્યા ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: P(x) = x^3 + 2x^2 એ ત્રિઘાત (ઘાત 3) બહુપદી છે.\nસ્ટેપ 2: બહુપદીની ઘાત 3 હોવાથી કુલ 3 શૂન્યો ગણાય છે (0, 0, -2)."
        },
        {
            id: "m_q08_09",
            questionText: "9) P(x) = x^3 + 4x^2 ના શૂન્યની સંખ્યા ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: P(x) = x^3 + 4x^2 ની મહત્તમ ઘાત 3 છે.\nસ્ટેપ 2: તેથી બહુપદીને કુલ 3 શૂન્યો (0, 0, -4) હોય છે."
        },
        {
            id: "m_q08_10",
            questionText: "10) P(x) = x^2 + 1 ના વાસ્તવિક શૂન્ય ________ છે.",
            options: ["0", "1", "2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વાસ્તવિક શૂન્ય માટે x^2 + 1 = 0 ⇒ x^2 = -1.\nસ્ટેપ 2: કોઈપણ વાસ્તવિક સંખ્યાનો વર્ગ ઋણ હોતો નથી, તેથી એકપણ વાસ્તવિક શૂન્ય મળતું નથી (સંખ્યા = 0)."
        },
        {
            id: "m_q08_11",
            questionText: "11) P(x) = x^2 - 1 ના વાસ્તવિક શૂન્ય ________ છે.",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: x^2 - 1 = (x - 1)(x + 1) = 0 ⇒ x = 1, -1.\nસ્ટેપ 2: તેથી 2 વાસ્તવિક શૂન્યો મળે છે."
        },
        {
            id: "m_q08_12",
            questionText: "12) ત્રિઘાત બહુપદીને વધુમાં વધુ ________ શૂન્ય હોય.",
            options: ["એક", "બે", "ત્રણ"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: ત્રિઘાત બહુપદીની ઘાત 3 હોય છે.\nસ્ટેપ 2: n ઘાતની બહુપદીને વધુમાં વધુ n શૂન્ય હોય, તેથી વધુમાં વધુ ત્રણ શૂન્ય હોય."
        },
        {
            id: "m_q08_13",
            questionText: "13) સુરેખ બહુપદીને ________ ઘાત હોય.",
            options: ["એક", "બે", "ત્રણ"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સુરેખ બહુપદીનું પ્રમાણિત સ્વરૂપ ax + b (a ≠ 0) છે.\nસ્ટેપ 2: જેમાં ચલ x ની ઘાત એક હોય છે."
        },
        {
            id: "m_q08_14",
            questionText: "14) દ્વિઘાત બહુપદી 4x^2 - 3x - 7 ના શૂન્યનો સરવાળો ________ છે. (March-2024)",
            options: ["\\frac{3}{4}", "\\frac{4}{3}", "\\frac{7}{3}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં a = 4, b = -3, c = -7 છે.\nસ્ટેપ 2: શૂન્યોનો સરવાળો = -\\frac{b}{a} = -\\frac{(-3)}{4} = \\frac{3}{4}."
        },
        {
            id: "m_q08_15",
            questionText: "15) દ્વિઘાત બહુપદી 3x^2 - 5x + 1 ના શૂન્યનો સરવાળો ________ છે.",
            options: ["\\frac{3}{4}", "\\frac{5}{3}", "\\frac{7}{3}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં a = 3, b = -5, c = 1 છે.\nસ્ટેપ 2: શૂન્યોનો સરવાળો = -\\frac{b}{a} = -\\frac{(-5)}{3} = \\frac{5}{3}."
        },
        {
            id: "m_q08_16",
            questionText: "16) દ્વિઘાત બહુપદી x^2 + 4x - 21 ના શૂન્યનો સરવાળો ________ છે.",
            options: ["-21", "4", "-4"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = 4, c = -21 છે.\nસ્ટેપ 2: શૂન્યોનો સરવાળો = -\\frac{b}{a} = -\\frac{4}{1} = -4."
        },
        {
            id: "m_q08_17",
            questionText: "17) દ્વિઘાત બહુપદી 6x^2 - 7x - 3 ના શૂન્યનો ગુણાકાર ________ છે.",
            options: ["-\\frac{3}{2}", "-\\frac{1}{2}", "-\\frac{1}{3}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં a = 6, b = -7, c = -3 છે.\nસ્ટેપ 2: શૂન્યોનો ગુણાકાર = \\frac{c}{a} = \\frac{-3}{6} = -\\frac{1}{2}."
        },
        {
            id: "m_q08_18",
            questionText: "18) દ્વિઘાત બહુપદી x^2 - 3x + 2 ના શૂન્યનો ગુણાકાર ________ છે.",
            options: ["-2", "1", "2"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = -3, c = 2 છે.\nસ્ટેપ 2: શૂન્યોનો ગુણાકાર = \\frac{c}{a} = \\frac{2}{1} = 2."
        },
        {
            id: "m_q08_19",
            questionText: "19) સુરેખ બહુપદી P(x) = 7x - 3 નું શૂન્ય ________ છે.",
            options: ["-\\frac{3}{7}", "-\\frac{7}{3}", "\\frac{3}{7}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: શૂન્ય શોધવા P(x) = 0 લેતાં: 7x - 3 = 0.\nસ્ટેપ 2: 7x = 3 ⇒ x = \\frac{3}{7}."
        },
        {
            id: "m_q08_20",
            questionText: "20) સુરેખ બહુપદી P(x) = 9x - 27 નું શૂન્ય ________ છે.",
            options: ["3", "6", "9"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 9x - 27 = 0 ⇒ 9x = 27.\nસ્ટેપ 2: x = \\frac{27}{9} = 3."
        },
        {
            id: "m_q08_21",
            questionText: "21) સુરેખ બહુપદી P(x) = \\sqrt{3}x - 3 નું શૂન્ય ________ છે.",
            options: ["3", "-\\sqrt{3}", "\\sqrt{3}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: \\sqrt{3}x - 3 = 0 ⇒ \\sqrt{3}x = 3.\nસ્ટેપ 2: x = \\frac{3}{\\sqrt{3}} = \\frac{\\sqrt{3} × \\sqrt{3}}{\\sqrt{3}} = \\sqrt{3}."
        },
        {
            id: "m_q08_22",
            questionText: "22) સુરેખ બહુપદી P(x) = 3x - 11 નું શૂન્ય ________ છે.",
            options: ["-\\frac{11}{3}", "\\frac{11}{3}", "\\frac{3}{11}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 3x - 11 = 0 ⇒ 3x = 11.\nસ્ટેપ 2: x = \\frac{11}{3}."
        },
        {
            id: "m_q08_23",
            questionText: "23) સુરેખ બહુપદી P(x) = ax - b નું શૂન્ય ________ છે.",
            options: ["-\\frac{b}{a}", "\\frac{a}{b}", "\\frac{b}{a}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: ax - b = 0 ⇒ ax = b.\nસ્ટેપ 2: x = \\frac{b}{a}."
        },
        {
            id: "m_q08_24",
            questionText: "24) P(x) = 7 - 5x^3 - x^2 + 2x બહુપદીને ________ ઘાત છે.",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બહુપદીમાં ચલ x ની સૌથી મોટી ઘાત 3 (પદ -5x^3 માં) છે.\nસ્ટેપ 2: તેથી બહુપદીની ઘાત 3 છે."
        },
        {
            id: "m_q08_25",
            questionText: "25) n ઘાત વાળી બહુપદીને મહત્તમ ________ શૂન્ય હોય.",
            options: ["n", "n^2", "n^3"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બહુપદીના શૂન્યોની મહત્તમ સંખ્યા તેની ઘાત જેટલી હોય છે.\nસ્ટેપ 2: તેથી n ઘાત વાળી બહુપદીને મહત્તમ n શૂન્ય હોય."
        },
        {
            id: "m_q08_26",
            questionText: "26) જો બહુપદી x^2 - 2x + 5 ના શૂન્ય a, b હોય, તો a × b = ________. (March-2025)",
            options: ["3", "4", "5"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બહુપદી x^2 - 2x + 5 માં A = 1, B = -2, C = 5.\nસ્ટેપ 2: શૂન્યોનો ગુણાકાર a × b = \\frac{C}{A} = \\frac{5}{1} = 5."
        },
        {
            id: "m_q08_27",
            questionText: "27) જો બહુપદી x^2 - 3x + 2 ના શૂન્ય α, β હોય, તો α + β = ________. (June-2026)",
            options: ["3", "-5", "-3"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = -3, c = 2.\nસ્ટેપ 2: α + β = -\\frac{b}{a} = -\\frac{(-3)}{1} = 3."
        },
        {
            id: "m_q08_28",
            questionText: "28) બહુપદી P(x) = x^2 - 5x + 6 ના શૂન્યનો ગુણાકાર ________ છે. (March-2026)",
            options: ["6", "5", "-6"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં a = 1, b = -5, c = 6.\nસ્ટેપ 2: શૂન્યોનો ગુણાકાર = \\frac{c}{a} = \\frac{6}{1} = 6."
        }
    ]
}

const mathsPrashna09Chapter: QuizChapter = {
    id: "maths_q09",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 9",
    title: "સંભાવના (ખાલી જગ્યા)",
    subtitle: "પ્રકરણ 14 • 21 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q09_01",
            questionText: "1) ગણિતના પ્રશ્નપત્રમાં કિરણને 80 માંથી 81 ગુણ મેળવવાની સંભાવના ________ છે.",
            options: ["0", "1", "80"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 80 ગુણના પ્રશ્નપત્રમાં 81 ગુણ મેળવવા અશક્ય છે.\nસ્ટેપ 2: અશક્ય ઘટનાની સંભાવના હંમેશા 0 હોય છે."
        },
        {
            id: "m_q09_02",
            questionText: "2) ________ ઘટનાની સંભાવના ન હોઈ શકે.",
            options: ["0", "-1", "1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: કોઈપણ ઘટના E માટે 0 ≤ P(E) ≤ 1 હોય છે.\nસ્ટેપ 2: સંભાવના ક્યારેય ઋણ ન હોઈ શકે, તેથી -1 ઘટનાની સંભાવના ન હોઈ શકે."
        },
        {
            id: "m_q09_03",
            questionText: "3) લિપ વર્ષ ન હોય તેવા વર્ષમાં 53 રવિવાર આવે તેની સંભાવના ________ હોય.",
            options: ["\\frac{1}{7}", "\\frac{2}{7}", "\\frac{3}{7}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બિન-લિપ વર્ષમાં 365 દિવસ = 52 અઠવાડિયા + 1 વધારાનો દિવસ.\nસ્ટેપ 2: આ 1 દિવસ અઠવાડિયાના 7 વારમાંથી કોઈપણ હોઈ શકે.\nસ્ટેપ 3: તેથી 53 રવિવાર આવવાની સંભાવના = \\frac{1}{7}."
        },
        {
            id: "m_q09_04",
            questionText: "4) ત્રણ સમતોલ સિક્કાને એકસાથે ઉછાળતાં ઓછામાં ઓછી બે છાપ મળે તેની સંભાવના ________ છે.",
            options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{3}{8}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કુલ શક્ય પરિણામો (8): {HHH, HHT, HTH, THH, HTT, THT, TTH, TTT}.\nસ્ટેપ 2: ઓછામાં ઓછી 2 છાપ (2 અથવા 3 છાપ) ધરાવતાં પરિણામો: {HHH, HHT, HTH, THH} = 4.\nસ્ટેપ 3: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
        },
        {
            id: "m_q09_05",
            questionText: "5) સમતોલ પાસા પર 7 અંક આવે તેની સંભાવના ________ છે.",
            options: ["0", "1", "\\frac{1}{7}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર માત્ર 1 થી 6 અંકો જ હોય છે.\nસ્ટેપ 2: 7 આવવો અશક્ય ઘટના છે, તેથી સંભાવના 0 છે."
        },
        {
            id: "m_q09_06",
            questionText: "6) અશક્ય ઘટનાની પૂરક ઘટનાની સંભાવના ________ છે.",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અશક્ય ઘટનાની સંભાવના P(E) = 0.\nસ્ટેપ 2: તેની પૂરક ઘટના P(\\bar{E}) = 1 - P(E) = 1 - 0 = 1."
        },
        {
            id: "m_q09_07",
            questionText: "7) તમારા હાથમાં રહેલા પ્રશ્નપત્રમાં 60 માંથી 61 ગુણ આવે તેની સંભાવના ________ છે.",
            options: ["0", "1", "\\frac{1}{61}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 60 ગુણના પેપરમાં 61 ગુણ મેળવવા અશક્ય છે.\nસ્ટેપ 2: તેથી સંભાવના 0 છે."
        },
        {
            id: "m_q09_08",
            questionText: "8) ચોક્કસ ઘટનાની સંભાવના ________ છે.",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: જે ઘટના બનવી નિશ્ચિત (ચોક્કસ) છે તેની સંભાવના 1 હોય છે."
        },
        {
            id: "m_q09_09",
            questionText: "9) એક સિક્કાને ત્રણ વખત ઉછાળતાં મળતા શક્ય કુલ પરિણામોની સંખ્યા ________ છે. (March-2024)",
            options: ["4", "6", "8"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: સિક્કાને n વખત ઉછાળતાં કુલ પરિણામો = 2^n.\nસ્ટેપ 2: અહીં n = 3 હોવાથી કુલ પરિણામો = 2^3 = 8."
        },
        {
            id: "m_q09_10",
            questionText: "10) એક સિક્કાને બે વખત ઉછાળતાં મળતા શક્ય કુલ પરિણામોની સંખ્યા ________ છે.",
            options: ["4", "6", "8"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 2^2 = 4 પરિણામો મળે: {HH, HT, TH, TT}."
        },
        {
            id: "m_q09_11",
            questionText: "11) એક પાસાને બે વખત ઉછાળતાં મળતા શક્ય કુલ પરિણામોની સંખ્યા ________ છે.",
            options: ["6", "36", "12"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પાસાને બે વખત ઉછાળતાં કુલ પરિણામો = 6 × 6 = 36."
        },
        {
            id: "m_q09_12",
            questionText: "12) એક પાસાને એક વખત ઉછાળતાં મળતા શક્ય કુલ પરિણામોની સંખ્યા ________ છે. (March-2025)",
            options: ["6", "36", "12"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર 1, 2, 3, 4, 5, 6 એમ કુલ 6 શક્ય પરિણામો મળે."
        },
        {
            id: "m_q09_13",
            questionText: "13) સમતોલ પાસા પર અયુગ્મ અંક આવે તેની સંભાવના ________ છે.",
            options: ["\\frac{1}{2}", "\\frac{1}{3}", "\\frac{1}{6}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર અયુગ્મ અંકો {1, 3, 5} એટલે કે 3 છે; કુલ પરિણામ 6.\nસ્ટેપ 2: સંભાવના = \\frac{3}{6} = \\frac{1}{2}."
        },
        {
            id: "m_q09_14",
            questionText: "14) જે જન્મે છે તે મૃત્યુ પામે તે ઘટનાની સંભાવના ________ છે.",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: આ ચોક્કસ (નિશ્ચિત) ઘટના છે, તેથી તેની સંભાવના 1 છે."
        },
        {
            id: "m_q09_15",
            questionText: "15) સમતોલ પાસાને ઉછાળતાં અંક 7 આવે તેની સંભાવના ________ છે.",
            options: ["0", "1", "\\frac{1}{7}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર 7 અંક શક્ય નથી (અશક્ય ઘટના), તેથી સંભાવના 0."
        },
        {
            id: "m_q09_16",
            questionText: "16) પ્રયોગની તમામ મૂળભૂત (પ્રાથમિક) ઘટનાઓનો સરવાળો ________ છે. (June-2026)",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: કોઈપણ યાદચ્છિક પ્રયોગની તમામ પ્રાથમિક ઘટનાઓની સંભાવનાઓનો સરવાળો હંમેશા 1 થાય."
        },
        {
            id: "m_q09_17",
            questionText: "17) સૂર્ય પૂર્વમાં ઊગે તે ઘટનાની સંભાવના ________ છે.",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સૂર્ય હંમેશા પૂર્વમાં ઊગે છે, જે ચોક્કસ ઘટના હોવાથી સંભાવના 1 છે."
        },
        {
            id: "m_q09_18",
            questionText: "18) ઘટના E ની સંભાવના + ઘટના 'E નહીં' ની સંભાવના = ________ છે.",
            options: ["0", "1", "-1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પૂરક ઘટનાના નિયમ મુજબ P(E) + P(\\bar{E}) = 1."
        },
        {
            id: "m_q09_19",
            questionText: "19) સમતોલ પાસા પર 4 આવવાની સંભાવના ________ છે.",
            options: ["\\frac{1}{4}", "\\frac{1}{6}", "\\frac{4}{6}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પાસા પર 4 ફક્ત 1 વખત આવે છે અને કુલ 6 પરિણામો છે.\nસ્ટેપ 2: તેથી સંભાવના = \\frac{1}{6}."
        },
        {
            id: "m_q09_20",
            questionText: "20) ગણિતના 50 ગુણના પ્રશ્નપત્રમાં કોઈ વિદ્યાર્થીને 0 ગુણ મળે તેની સંભાવના ________ થશે. (June-2025)",
            options: ["\\frac{1}{50}", "\\frac{1}{51}", "0"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 50 ગુણના પેપરમાં 0 થી 50 સુધી કુલ 50 + 1 = 51 શક્ય ગુણ હોય.\nસ્ટેપ 2: તેમાંથી 0 ગુણ 1 જ શક્યતા હોવાથી સંભાવના = \\frac{1}{51}."
        },
        {
            id: "m_q09_21",
            questionText: "21) સમતોલ પાસાને એક વખત ઉછાળતાં પાસા પરનો અંક 1 આવવાની સંભાવના ________ છે. (March-2026)",
            options: ["\\frac{1}{6}", "\\frac{1}{4}", "\\frac{3}{4}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સાનુકૂળ પરિણામ {1} એટલે 1 છે અને કુલ પરિણામ 6 છે.\nસ્ટેપ 2: સંભાવના = \\frac{1}{6}."
        }
    ]
}

// From MathsPrashna10To11.kt
const mathsPrashna10Chapter: QuizChapter = {
    id: "maths_q10",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 10",
    title: "ત્રિકોણમિતિ (ખાલી જગ્યા)",
    subtitle: "પ્રકરણ 8 • 31 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q10_01",
            questionText: "1) cos^2 A + sin^2 A = ________",
            options: ["0", "-1", "1"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: મૂળભૂત ત્રિકોણમિતીય નિત્યસમ: sin^2 A + cos^2 A = 1."
        },
        {
            id: "m_q10_02",
            questionText: "2) sec^2 A - tan^2 A = ________",
            options: ["0", "-1", "1"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: નિત્યસમ 1 + tan^2 A = sec^2 A ⇒ sec^2 A - tan^2 A = 1."
        },
        {
            id: "m_q10_03",
            questionText: "3) 1 + tan^2 A = ________",
            options: ["cos^2 A", "sec^2 A", "cot^2 A"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ત્રિકોણમિતીય નિત્યસમ મુજબ 1 + tan^2 A = sec^2 A."
        },
        {
            id: "m_q10_04",
            questionText: "4) cosec^2 A - cot^2 A = ________",
            options: ["0", "-1", "1"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: નિત્યસમ 1 + cot^2 A = cosec^2 A ⇒ cosec^2 A - cot^2 A = 1."
        },
        {
            id: "m_q10_05",
            questionText: "5) cot^2 A + 1 = ________",
            options: ["cos^2 A", "sec^2 A", "cosec^2 A"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: ત્રિકોણમિતીય નિત્યસમ મુજબ cot^2 A + 1 = cosec^2 A."
        },
        {
            id: "m_q10_06",
            questionText: "6) tan θ · cot θ = ________ (March-2024)",
            options: ["0", "-1", "1"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: cot θ = \\frac{1}{tan θ} હોય છે.\nસ્ટેપ 2: તેથી tan θ × \\frac{1}{tan θ} = 1."
        },
        {
            id: "m_q10_07",
            questionText: "7) જ્યારે A = ________ હોય ત્યારે sin 2A = 2 sin A સત્ય હોય.",
            options: ["0°", "45°", "60°"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: A = 0° મૂકતાં, ડા.બા. = sin(2 × 0°) = sin 0° = 0.\nસ્ટેપ 2: જ.બા. = 2 sin 0° = 2(0) = 0.\nસ્ટેપ 3: ડા.બા. = જ.બા., તેથી A = 0°."
        },
        {
            id: "m_q10_08",
            questionText: "8) જેમ જેમ θ નું મૂલ્ય વધે તેમ તેમ sin θ નું મૂલ્ય ________ છે.",
            options: ["વધે", "ઘટે", "ઋણ"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 0° થી 90° માં sin 0° = 0 થી sin 90° = 1 થાય છે.\nસ્ટેપ 2: તેથી θ વધે તેમ sin θ નું મૂલ્ય વધે છે."
        },
        {
            id: "m_q10_09",
            questionText: "9) જેમ જેમ θ નું મૂલ્ય ઘટે તેમ તેમ sin θ નું મૂલ્ય ________ છે.",
            options: ["વધે", "ઘટે", "ઋણ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: θ 90° થી ઘટીને 0° થાય તેમ sin θ 1 થી ઘટીને 0 થાય છે.\nસ્ટેપ 2: તેથી મૂલ્ય ઘટે છે."
        },
        {
            id: "m_q10_10",
            questionText: "10) જેમ જેમ θ નું મૂલ્ય ઘટે તેમ તેમ cos θ નું મૂલ્ય ________ છે.",
            options: ["વધે", "ઘટે", "ઋણ"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: cos 90° = 0 થી cos 0° = 1 તરફ જતાં મૂલ્ય વધે છે.\nસ્ટેપ 2: તેથી θ ઘટે તેમ cos θ વધે છે."
        },
        {
            id: "m_q10_11",
            questionText: "11) જેમ જેમ θ નું મૂલ્ય વધે તેમ તેમ cos θ નું મૂલ્ય ________ છે.",
            options: ["વધે", "ઘટે", "ઋણ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: θ 0° થી વધીને 90° થાય તેમ cos θ 1 થી ઘટીને 0 થાય છે.\nસ્ટેપ 2: તેથી મૂલ્ય ઘટે છે."
        },
        {
            id: "m_q10_12",
            questionText: "12) sin^2 30° = ________",
            options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: sin 30° = \\frac{1}{2}.\nસ્ટેપ 2: sin^2 30° = (\\frac{1}{2})^2 = \\frac{1}{4}."
        },
        {
            id: "m_q10_13",
            questionText: "13) sin^2 45° = ________",
            options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: sin 45° = \\frac{1}{\\sqrt{2}}.\nસ્ટેપ 2: sin^2 45° = (\\frac{1}{\\sqrt{2}})^2 = \\frac{1}{2}."
        },
        {
            id: "m_q10_14",
            questionText: "14) sin^2 60° = ________",
            options: ["\\frac{3}{4}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: sin 60° = \\frac{\\sqrt{3}}{2}.\nસ્ટેપ 2: sin^2 60° = (\\frac{\\sqrt{3}}{2})^2 = \\frac{3}{4}."
        },
        {
            id: "m_q10_15",
            questionText: "15) cos^2 30° = ________",
            options: ["\\frac{3}{4}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: cos 30° = \\frac{\\sqrt{3}}{2}.\nસ્ટેપ 2: cos^2 30° = (\\frac{\\sqrt{3}}{2})^2 = \\frac{3}{4}."
        },
        {
            id: "m_q10_16",
            questionText: "16) cos^2 45° = ________",
            options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: cos 45° = \\frac{1}{\\sqrt{2}}.\nસ્ટેપ 2: cos^2 45° = (\\frac{1}{\\sqrt{2}})^2 = \\frac{1}{2}."
        },
        {
            id: "m_q10_17",
            questionText: "17) tan^2 30° = ________",
            options: ["\\frac{1}{3}", "\\frac{1}{\\sqrt{3}}", "\\sqrt{3}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: tan 30° = \\frac{1}{\\sqrt{3}}.\nસ્ટેપ 2: tan^2 30° = (\\frac{1}{\\sqrt{3}})^2 = \\frac{1}{3}."
        },
        {
            id: "m_q10_18",
            questionText: "18) tan^2 45° = ________",
            options: ["\\frac{1}{3}", "1", "\\sqrt{3}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: tan 45° = 1.\nસ્ટેપ 2: tan^2 45° = 1^2 = 1."
        },
        {
            id: "m_q10_19",
            questionText: "19) tan^2 60° = ________",
            options: ["3", "\\frac{1}{\\sqrt{3}}", "\\sqrt{3}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: tan 60° = \\sqrt{3}.\nસ્ટેપ 2: tan^2 60° = (\\sqrt{3})^2 = 3."
        },
        {
            id: "m_q10_20",
            questionText: "20) cot^2 30° = ________",
            options: ["3", "\\frac{1}{\\sqrt{3}}", "\\sqrt{3}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: cot 30° = \\sqrt{3}.\nસ્ટેપ 2: cot^2 30° = (\\sqrt{3})^2 = 3."
        },
        {
            id: "m_q10_21",
            questionText: "21) cot^2 45° = ________",
            options: ["\\frac{1}{3}", "1", "\\sqrt{3}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: cot 45° = 1.\nસ્ટેપ 2: cot^2 45° = 1^2 = 1."
        },
        {
            id: "m_q10_22",
            questionText: "22) sec^2 30° = ________",
            options: ["\\frac{2}{\\sqrt{3}}", "\\sqrt{2}", "\\frac{4}{3}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: sec 30° = \\frac{2}{\\sqrt{3}}.\nસ્ટેપ 2: sec^2 30° = (\\frac{2}{\\sqrt{3}})^2 = \\frac{4}{3}."
        },
        {
            id: "m_q10_23",
            questionText: "23) sec^2 45° = ________",
            options: ["2", "\\sqrt{2}", "\\frac{2}{\\sqrt{3}}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: sec 45° = \\sqrt{2}.\nસ્ટેપ 2: sec^2 45° = (\\sqrt{2})^2 = 2."
        },
        {
            id: "m_q10_24",
            questionText: "24) sec^2 60° = ________",
            options: ["\\frac{2}{\\sqrt{3}}", "\\frac{4}{3}", "4"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: sec 60° = 2.\nસ્ટેપ 2: sec^2 60° = 2^2 = 4."
        },
        {
            id: "m_q10_25",
            questionText: "25) cosec^2 30° = ________",
            options: ["\\frac{2}{\\sqrt{3}}", "\\frac{4}{3}", "4"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: cosec 30° = 2.\nસ્ટેપ 2: cosec^2 30° = 2^2 = 4."
        },
        {
            id: "m_q10_26",
            questionText: "26) cosec^2 45° = ________",
            options: ["2", "\\sqrt{2}", "\\frac{2}{\\sqrt{3}}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: cosec 45° = \\sqrt{2}.\nસ્ટેપ 2: cosec^2 45° = (\\sqrt{2})^2 = 2."
        },
        {
            id: "m_q10_27",
            questionText: "27) cosec^2 60° = ________",
            options: ["\\frac{2}{\\sqrt{3}}", "\\sqrt{2}", "\\frac{4}{3}"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: cosec 60° = \\frac{2}{\\sqrt{3}}.\nસ્ટેપ 2: cosec^2 60° = (\\frac{2}{\\sqrt{3}})^2 = \\frac{4}{3}."
        },
        {
            id: "m_q10_28",
            questionText: "28) sin 30° = ________ (March-2025)",
            options: ["\\frac{1}{2}", "\\frac{1}{\\sqrt{2}}", "\\frac{\\sqrt{3}}{2}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ત્રિકોણમિતીય કોષ્ટક મુજબ sin 30° = \\frac{1}{2}."
        },
        {
            id: "m_q10_29",
            questionText: "29) tan (A + B) = \\sqrt{3}, જ્યાં 0° < A + B ≤ 90° હોય, તો A + B = ________. (June-2025)",
            options: ["30°", "60°", "90°"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: tan (A + B) = \\sqrt{3} અને આપણે જાણીએ છીએ કે tan 60° = \\sqrt{3}.\nસ્ટેપ 2: સરખાવતાં A + B = 60°."
        },
        {
            id: "m_q10_30",
            questionText: "30) જો sin θ = cos θ હોય, તો θ = ________. (June-2026)",
            options: ["30°", "45°", "60°"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: sin 45° = \\frac{1}{\\sqrt{2}} અને cos 45° = \\frac{1}{\\sqrt{2}}.\nસ્ટેપ 2: બંને મૂલ્યો θ = 45° માટે સમાન થાય છે."
        },
        {
            id: "m_q10_31",
            questionText: "31) જો sin θ = cos θ હોય, તો tan θ = ________. (March-2026)",
            options: ["\\frac{1}{\\sqrt{2}}", "\\sqrt{2}", "1"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: tan θ = \\frac{sin θ}{cos θ}.\nસ્ટેપ 2: અહીં sin θ = cos θ આપેલ હોવાથી tan θ = \\frac{cos θ}{cos θ} = 1."
        }
    ]
}

const mathsPrashna11Chapter: QuizChapter = {
    id: "maths_q11",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 11",
    title: "વર્તુળ",
    subtitle: "પ્રકરણ 10 • 13 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q11_01",
            questionText: "1) વર્તુળને વધુમાં વધુ ________ સમાંતર સ્પર્શક હોઈ શકે. (March-2024)",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળના વ્યાસના બંને અંત્યબિંદુઓ પર દોરેલા સ્પર્શકો જ પરસ્પર સમાંતર હોય છે.\nસ્ટેપ 2: તેથી વધુમાં વધુ 2 સમાંતર સ્પર્શક હોઈ શકે."
        },
        {
            id: "m_q11_02",
            questionText: "2) વર્તુળને બે બિંદુમાં છેદતી રેખાને ________ કહે છે.",
            options: ["સ્પર્શક", "છેદિકા", "જીવા"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: જે રેખા વર્તુળને બે ભિન્ન બિંદુઓમાં છેદે તેને વર્તુળની છેદિકા કહે છે."
        },
        {
            id: "m_q11_03",
            questionText: "3) સ્પર્શક વર્તુળને ________ બિંદુ(ઓ)માં છેદે છે.",
            options: ["બે", "અનન્ય", "એક કરતાં વધુ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સ્પર્શક વર્તુળને માત્ર એક જ (અનન્ય) બિંદુમાં સ્પર્શે કે છેદે છે."
        },
        {
            id: "m_q11_04",
            questionText: "4) વર્તુળ અને સ્પર્શકનાં સામાન્ય બિંદુને ________ કહે છે.",
            options: ["મધ્યબિંદુ", "છેદબિંદુ", "સ્પર્શબિંદુ"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળ અને તેના સ્પર્શકના સામાન્ય બિંદુને સ્પર્શબિંદુ કહેવાય."
        },
        {
            id: "m_q11_05",
            questionText: "5) વર્તુળનો સ્પર્શક વર્તુળને ________ બિંદુ(ઓ)માં સ્પર્શે છે.",
            options: ["એક", "બે", "એક કરતાં વધુ"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્તુળનો સ્પર્શક વર્તુળને માત્ર એક જ બિંદુમાં સ્પર્શે છે."
        },
        {
            id: "m_q11_06",
            questionText: "6) વર્તુળની છેદિકા વર્તુળને ________ બિંદુ(ઓ)માં છેદે છે. (June-2026)",
            options: ["એક", "બે", "બે કરતાં વધુ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળની છેદિકા વર્તુળને બે ભિન્ન બિંદુઓમાં છેદે છે."
        },
        {
            id: "m_q11_07",
            questionText: "7) વર્તુળની મોટામાં મોટી જીવાને ________ કહે છે.",
            options: ["છેદિકા", "ત્રિજ્યા", "વ્યાસ"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવા સૌથી મોટી હોય છે, જેને વ્યાસ કહે છે."
        },
        {
            id: "m_q11_08",
            questionText: "8) વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવાને ________ કહે છે.",
            options: ["ત્રિજ્યા", "વ્યાસ", "સ્પર્શક"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવાને વ્યાસ કહેવામાં આવે છે."
        },
        {
            id: "m_q11_09",
            questionText: "9) વર્તુળનો સ્પર્શક અને સ્પર્શબિંદુએ દોરેલી ત્રિજ્યા ________ હોય છે.",
            options: ["સમાંતર", "સમાન", "લંબ"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: પ્રમેય 10.1 મુજબ વર્તુળના કોઈ બિંદુએ દોરેલ સ્પર્શક, સ્પર્શબિંદુમાંથી પસાર થતી ત્રિજ્યાને લંબ (90° ખૂણે) હોય છે."
        },
        {
            id: "m_q11_10",
            questionText: "10) વર્તુળના બહારના બિંદુમાંથી વર્તુળને દોરેલ સ્પર્શકોની લંબાઈ ________ હોય છે.",
            options: ["સમાન", "અડધી", "બમણી"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રમેય 10.2 મુજબ વર્તુળના બહારના બિંદુમાંથી દોરેલા બંને સ્પર્શકોની લંબાઈ સમાન હોય છે."
        },
        {
            id: "m_q11_11",
            questionText: "11) વર્તુળની અંદરના બિંદુમાંથી વર્તુળને ________ સ્પર્શકો દોરી શકાય. (March-2025)",
            options: ["2", "1", "0"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળની અંદરના બિંદુમાંથી પસાર થતી દરેક રેખા વર્તુળને બે બિંદુમાં છેદે (છેદિકા બને).\nસ્ટેપ 2: તેથી 0 સ્પર્શકો દોરી શકાય."
        },
        {
            id: "m_q11_12",
            questionText: "12) એક વર્તુળને ________ સ્પર્શક હોય છે. (June-2025)",
            options: ["1", "2", "અસંખ્ય"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળ પર અસંખ્ય બિંદુઓ આવેલા હોય છે અને દરેક બિંદુએ એક સ્પર્શક દોરી શકાય.\nસ્ટેપ 2: તેથી વર્તુળને અસંખ્ય સ્પર્શકો હોય છે."
        },
        {
            id: "m_q11_13",
            questionText: "13) વર્તુળની બહારના બિંદુમાંથી વર્તુળને ________ સ્પર્શકો દોરી શકાય. (March-2026)",
            options: ["2", "1", "0"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્તુળની બહાર આવેલા કોઈ એક બિંદુમાંથી વર્તુળને વધુમાં વધુ 2 સ્પર્શકો દોરી શકાય."
        }
    ]
}

// From MathsPrashna12To13.kt
const mathsPrashna12Chapter: QuizChapter = {
    id: "maths_q12",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 12",
    title: "આંકડાશાસ્ત્ર (ખાલી જગ્યા)",
    subtitle: "પ્રકરણ 13 • 19 ખાલી જગ્યાઓ (3 વિકલ્પો)",
    questionTypeLabel: "ખાલી જગ્યા (3 વિકલ્પો)",
    questions: [
        {
            id: "m_q12_01",
            questionText: "1) 0.05, 0.50, 0.055, 0.505 અને 0.55 નો મધ્યસ્થ ________ છે.",
            options: ["0.505", "0.50", "0.05"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ચડતો ક્રમ: 0.05, 0.055, 0.50, 0.505, 0.55.\nસ્ટેપ 2: કુલ 5 અવલોકનો છે, તેથી વચ્ચેનું (ત્રીજું) અવલોકન મધ્યસ્થ = 0.50."
        },
        {
            id: "m_q12_02",
            questionText: "2) નીચે આપેલ માહિતીના અવલોકનોનો મધ્યસ્થ શોધો: 5, 7, 6, 9, 8, 17, 4",
            options: ["9", "7", "8"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ચડતો ક્રમ: 4, 5, 6, 7, 8, 9, 17.\nસ્ટેપ 2: કુલ 7 અવલોકનોમાં વચ્ચેનું (ચોથું) અવલોકન મધ્યસ્થ = 7 છે."
        },
        {
            id: "m_q12_03",
            questionText: "3) પાંચ ક્રમિક અવલોકનો 0, 2, 3, m, 5 નો બહુલક 3 હોય, તો m = ________.",
            options: ["2", "3", "5"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બહુલક 3 હોવા માટે 3 અવલોકન સૌથી વધુ વખત (ઓછામાં ઓછું બે વખત) આવવું જોઈએ.\nસ્ટેપ 2: તેથી m = 3 હોવું જોઈએ."
        },
        {
            id: "m_q12_04",
            questionText: "4) આપેલ માહિતી 4, 5, 6, 3, 4, 0, 3, 2, 3, 5 નો બહુલક ________ થાય.",
            options: ["3", "4", "5"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં 3 ત્રણ વખત, 4 બે વખત અને 5 બે વખત આવે છે.\nસ્ટેપ 2: સૌથી વધુ વખત 3 આવતો હોવાથી બહુલક = 3."
        },
        {
            id: "m_q12_05",
            questionText: "5) કોઈ ગોલંદાજે એક દિવસીય ક્રિકેટ મેચની શ્રેણીમાં લીધેલ વિકેટની સંખ્યા 4, 5, 6, 3, 4, 0, 3, 5, 4 હોય, તો માહિતીનો બહુલક શોધો.",
            options: ["3", "4", "5"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં 4 સૌથી વધુ 3 વખત આવે છે.\nસ્ટેપ 2: તેથી બહુલક = 4."
        },
        {
            id: "m_q12_06",
            questionText: "6) આપેલ અવલોકનો 2, 6, 4, 5, 0, 2, 1, 3, 2, 3 નો બહુલક શોધો. (March-2025)",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં 2 સૌથી વધુ 3 વખત પુનરાવર્તન પામે છે.\nસ્ટેપ 2: તેથી બહુલક = 2."
        },
        {
            id: "m_q12_07",
            questionText: "7) અવર્ગીકૃત માહિતીમાં સૌથી વધુ વખત પુનરાવર્તન પામતા અવલોકનને ________ કહે છે.",
            options: ["મધ્યક", "મધ્યસ્થ", "બહુલક"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: માહિતીમાં સૌથી વધુ આવૃત્તિ ધરાવતા અવલોકનને બહુલક કહેવામાં આવે છે."
        },
        {
            id: "m_q12_08",
            questionText: "8) વર્ગ 65 - 75 ની વર્ગ લંબાઈ ________ છે.",
            options: ["10", "65", "75"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્ગ લંબાઈ (h) = ઊર્ધ્વ સીમા - અધ: સીમા.\nસ્ટેપ 2: 75 - 65 = 10."
        },
        {
            id: "m_q12_09",
            questionText: "9) 55 - 65 વર્ગની મધ્યકિંમત ________ છે.",
            options: ["50", "55", "60"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: મધ્યકિંમત = \\frac{અધ: સીમા + ઊર્ધ્વ સીમા}{2}.\nસ્ટેપ 2: \\frac{55 + 65}{2} = \\frac{120}{2} = 60."
        },
        {
            id: "m_q12_10",
            questionText: "10) 30 - 40 વર્ગની મધ્યકિંમત ________ છે.",
            options: ["30", "35", "40"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યકિંમત = \\frac{30 + 40}{2} = \\frac{70}{2} = 35."
        },
        {
            id: "m_q12_11",
            questionText: "11) અવલોકનો 12, 13, x, 17, 18, 20 નો મધ્યક 16 છે, તો x ની કિંમત ________ છે.",
            options: ["14", "15", "16"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: મધ્યક = \\frac{12 + 13 + x + 17 + 18 + 20}{6} = 16.\nસ્ટેપ 2: 80 + x = 16 × 6 = 96.\nસ્ટેપ 3: x = 96 - 80 = 16."
        },
        {
            id: "m_q12_12",
            questionText: "12) પ્રથમ 10 પ્રાકૃતિક સંખ્યાઓનો સરેરાશ = ________.",
            options: ["5", "5.5", "6"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ 10 પ્રાકૃતિક સંખ્યાઓ 1 થી 10 નો સરવાળો = \\frac{10 × 11}{2} = 55.\nસ્ટેપ 2: સરેરાશ (મધ્યક) = \\frac{55}{10} = 5.5."
        },
        {
            id: "m_q12_13",
            questionText: "13) બહુલક - મધ્યક = ________ (મધ્યસ્થ - મધ્યક).",
            options: ["2", "3", "5"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: Z = 3M - 2\\bar{x} પરથી Z - \\bar{x} = 3(M - \\bar{x}).\nસ્ટેપ 2: તેથી ખાલી જગ્યામાં 3 આવે."
        },
        {
            id: "m_q12_14",
            questionText: "14) પ્રચલિત સંકેતોમાં Z - M = ________ (M - \\bar{x}).",
            options: ["1", "2", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: Z = 3M - 2\\bar{x} બંને બાજુથી M બાદ કરતાં:\nસ્ટેપ 2: Z - M = 2M - 2\\bar{x} = 2(M - \\bar{x}).\nસ્ટેપ 3: તેથી ખાલી જગ્યામાં 2 આવે."
        },
        {
            id: "m_q12_15",
            questionText: "15) ________ એ સૌથી વધુ વખત ઉપયોગમાં લેવાતું મધ્યવર્તી સ્થિતિમાનનું માપ છે.",
            options: ["મધ્યક", "મધ્યસ્થ", "બહુલક"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: મધ્યક, મધ્યસ્થ અને બહુલક પૈકી મધ્યક (સરેરાશ) સૌથી વધુ વખત ઉપયોગમાં લેવાતું મધ્યવર્તી સ્થિતિમાનનું માપ છે."
        },
        {
            id: "m_q12_16",
            questionText: "16) -2, -3, 0, 1, 3, 2, 7 નો મધ્યસ્થ ________ છે. (March-2024)",
            options: ["-2", "1", "3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ચડતો ક્રમ: -3, -2, 0, 1, 2, 3, 7.\nસ્ટેપ 2: 7 અવલોકનોમાં મધ્યમ (ચોથું) અવલોકન 1 છે, તેથી મધ્યસ્થ = 1."
        },
        {
            id: "m_q12_17",
            questionText: "17) અવલોકનો 0, 2, 3, 5, 3, 2, 4, 3, 0 નો બહુલક ________ શોધો. (June-2025)",
            options: ["1", "2", "3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: અહીં 3 સૌથી વધુ 3 વખત આવે છે (0 બે વખત, 2 બે વખત).\nસ્ટેપ 2: તેથી બહુલક = 3."
        },
        {
            id: "m_q12_18",
            questionText: "18) 1 થી 10 સુધીની પ્રાકૃતિક સંખ્યાઓનો મધ્યક = ________ થાય. (June-2026)",
            options: ["5", "5.5", "6"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યક = \\frac{1 + 2 + ... + 10}{10} = \\frac{55}{10} = 5.5."
        },
        {
            id: "m_q12_19",
            questionText: "19) આપેલ આવૃત્તિ વિતરણમાંથી બહુલક વર્ગ શોધો:",
            dataTable: {
                headers: ["વર્ગ", "40 - 50", "50 - 60", "60 - 70", "70 - 80", "80 - 90"],
                rows: [
                    ["આવૃત્તિ", "25", "5", "16", "8", "35"]
                ]
            },
            options: ["60 - 70", "40 - 50", "80 - 90"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બહુલક વર્ગ એટલે સૌથી વધુ આવૃત્તિ ધરાવતો વર્ગ.\nસ્ટેપ 2: અહીં મહત્તમ આવૃત્તિ 35 વર્ગ 80 - 90 ની છે.\nસ્ટેપ 3: તેથી બહુલક વર્ગ 80 - 90 છે."
        }
    ]
}

const mathsPrashna13Chapter: QuizChapter = {
    id: "maths_q13",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 13",
    title: "વાસ્તવિક સંખ્યાઓ (ખરા-ખોટા)",
    subtitle: "પ્રકરણ 1 • 16 ખરા-ખોટા પ્રશ્નો",
    questionTypeLabel: "ખરા-ખોટા",
    questions: [
        {
            id: "m_q13_01",
            questionText: "1) 120 અને 23 નો ગુ.સા.અ. 1 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 23 અવિભાજ્ય સંખ્યા છે અને 120 એ 23 વડે વિભાજ્ય નથી.\nસ્ટેપ 2: તેથી ગુ.સા.અ.(120, 23) = 1. વિધાન ખરું છે."
        },
        {
            id: "m_q13_02",
            questionText: "2) 15 અને 35 નો ગુ.સા.અ. 5 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 15 = 3 × 5 અને 35 = 7 × 5.\nસ્ટેપ 2: સામાન્ય અવયવ 5 હોવાથી ગુ.સા.અ. = 5. વિધાન ખરું છે."
        },
        {
            id: "m_q13_03",
            questionText: "3) 35 અને 22 નો ગુ.સા.અ. 1 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 35 = 5 × 7 અને 22 = 2 × 11.\nસ્ટેપ 2: બંનેમાં 1 સિવાય કોઈ સામાન્ય અવયવ નથી, તેથી ગુ.સા.અ. = 1. વિધાન ખરું છે."
        },
        {
            id: "m_q13_04",
            questionText: "4) 12 અને 21 નો ગુ.સા.અ. 3 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 12 = 2^2 × 3 અને 21 = 3 × 7.\nસ્ટેપ 2: સામાન્ય અવિભાજ્ય અવયવ 3 છે, તેથી ગુ.સા.અ. = 3. વિધાન ખરું છે."
        },
        {
            id: "m_q13_05",
            questionText: "5) 17, 23 અને 29 નો ગુ.સા.અ. 1 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 17, 23 અને 29 ત્રણેય અવિભાજ્ય સંખ્યાઓ છે.\nસ્ટેપ 2: તેમનો ગુ.સા.અ. 1 થાય. વિધાન ખરું છે."
        },
        {
            id: "m_q13_06",
            questionText: "6) 20 અને 30 નો ગુ.સા.અ. 1 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 20 = 2^2 × 5 અને 30 = 2 × 3 × 5.\nસ્ટેપ 2: ગુ.સા.અ.(20, 30) = 2 × 5 = 10 થાય, 1 નહીં. તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q13_07",
            questionText: "7) 17 અને 23 નો ગુ.સા.અ. 1 છે.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 17 અને 23 અવિભાજ્ય સંખ્યાઓ હોવાથી તેમનો ગુ.સા.અ. 1 છે. વિધાન ખરું છે."
        },
        {
            id: "m_q13_08",
            questionText: "8) ગુ.સા.અ.(5, 15) = 10 થાય.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 5 = 5 અને 15 = 3 × 5.\nસ્ટેપ 2: ગુ.સા.અ.(5, 15) = 5 થાય, 10 નહીં. તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q13_09",
            questionText: "9) બે અવિભાજ્ય સંખ્યાઓનો ગુ.સા.અ. 1 થાય.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બે ભિન્ન અવિભાજ્ય સંખ્યાઓ પરસ્પર સહ-અવિભાજ્ય હોય છે.\nસ્ટેપ 2: તેથી તેમનો ગુ.સા.અ. હંમેશા 1 થાય. વિધાન ખરું છે."
        },
        {
            id: "m_q13_10",
            questionText: "10) નાનામાં નાની અવિભાજ્ય સંખ્યા અને નાનામાં નાની વિભાજ્ય સંખ્યાનો લ.સા.અ. 4 થાય.",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: નાનામાં નાની અવિભાજ્ય સંખ્યા = 2 અને નાનામાં નાની વિભાજ્ય સંખ્યા = 4.\nસ્ટેપ 2: લ.સા.અ.(2, 4) = 4. વિધાન ખરું છે."
        },
        {
            id: "m_q13_11",
            questionText: "11) ગુ.સા.અ.(6, 72) = 6 થાય. (March-2026)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 72 = 6 × 12 હોવાથી 6 એ 72 નો અવયવ છે.\nસ્ટેપ 2: તેથી ગુ.સા.અ.(6, 72) = 6. વિધાન ખરું છે."
        },
        {
            id: "m_q13_12",
            questionText: "12) ગુ.સા.અ.(21, 31) = 1 થાય. (June-2026)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 31 અવિભાજ્ય સંખ્યા છે અને 21 = 3 × 7.\nસ્ટેપ 2: સામાન્ય અવયવ માત્ર 1 હોવાથી ગુ.સા.અ.(21, 31) = 1. વિધાન ખરું છે."
        },
        {
            id: "m_q13_13",
            questionText: "13) 17, 23 અને 29 નો ગુ.સા.અ. 1 છે. (March-2024)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ત્રણેય અવિભાજ્ય સંખ્યાઓ હોવાથી તેમનો ગુ.સા.અ. 1 છે. વિધાન ખરું છે."
        },
        {
            id: "m_q13_14",
            questionText: "14) સંમેય અને અસંમેય સંખ્યાઓનો સરવાળો અસંમેય હોય છે. (June-2025)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કોઈપણ સંમેય સંખ્યા અને અસંમેય સંખ્યાનો સરવાળો હંમેશા અસંમેય સંખ્યા મળે છે. વિધાન ખરું છે."
        },
        {
            id: "m_q13_15",
            questionText: "15) 12, 15 અને 21 નો ગુ.સા.અ. 1 છે. (March-2025)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: 12 = 2^2 × 3, 15 = 3 × 5, 21 = 3 × 7.\nસ્ટેપ 2: ત્રણેયમાં સામાન્ય અવયવ 3 હોવાથી ગુ.સા.અ. = 3 થાય, 1 નહીં. તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q13_16",
            questionText: "16) \\sqrt{2} એ અસંમેય સંખ્યા છે. (March-2025)",
            options: ["ખરું", "ખોટું"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\sqrt{2} ને \\frac{p}{q} સ્વરૂપમાં દર્શાવી શકાતી નથી, તે અસંમેય સંખ્યા છે. વિધાન ખરું છે."
        }
    ]
}

// From MathsPrashna14To16.kt
const tfOptions = ["ખરું", "ખોટું"];

const mathsPrashna14Chapter: QuizChapter = {
    id: "maths_q14",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 14",
    title: "બહુપદીઓ અને આલેખ (ખરા-ખોટા)",
    subtitle: "પ્રકરણ 2 • 15 ખરા-ખોટા પ્રશ્નો",
    questionTypeLabel: "ખરા-ખોટા",
    questions: [
        {
            id: "m_q14_01",
            questionText: "1) આકૃતિમાં કોઈ બહુપદી x = p(y) નો આલેખ આપેલ છે. આ કિસ્સામાં p(y) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં બહુપદી x = p(y) સ્વરૂપની હોવાથી y-અક્ષને છેદતાં કે સ્પર્શતાં બિંદુઓની સંખ્યા ગણવી.\nસ્ટેપ 2: આલેખ y-અક્ષને માત્ર 1 બિંદુએ સ્પર્શે છે.\nસ્ટેપ 3: તેથી p(y) ના શૂન્યોની સંખ્યા 1 છે — વિધાન ખરું છે.",
            graphPattern: "Q01_X_EQ_PY_ONE_Y_TOUCH"
        },
        {
            id: "m_q14_02",
            questionText: "2) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બહુપદી y = p(x) માટે x-અક્ષને છેદતાં બિંદુઓની સંખ્યા ગણવી.\nસ્ટેપ 2: આલેખ x-અક્ષને માત્ર 1 બિંદુમાં છેદે છે.\nસ્ટેપ 3: તેથી p(x) ના શૂન્યોની સંખ્યા 1 છે — વિધાન ખરું છે.",
            graphPattern: "Q02_Y_EQ_PX_ONE_X_CROSS"
        },
        {
            id: "m_q14_03",
            questionText: "3) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 1 છે. (March-2026)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બહુપદી y = p(x) માટે આલેખ x-અક્ષને કેટલા બિંદુઓમાં છેદે છે તે જોવું.\nસ્ટેપ 2: આપેલ આલેખ x-અક્ષને 3 ભિન્ન બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 3 છે, 1 નહીં — વિધાન ખોટું છે.",
            graphPattern: "Q03_Y_EQ_PX_THREE_X_CROSS"
        },
        {
            id: "m_q14_04",
            questionText: "4) આકૃતિમાં કોઈ બહુપદી x = p(y) નો આલેખ આપેલ છે. આ કિસ્સામાં p(y) ના શૂન્યોની સંખ્યા 2 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં સમીકરણ x = p(y) આપેલ હોવાથી y-અક્ષને છેદતાં બિંદુઓ ગણવા.\nસ્ટેપ 2: પરવલય આલેખ y-અક્ષને માત્ર 1 જ બિંદુમાં છેદે છે.\nસ્ટેપ 3: તેથી p(y) ના શૂન્યોની સંખ્યા 1 છે, 2 નહીં — વિધાન ખોટું છે.",
            graphPattern: "Q04_X_EQ_PY_ONE_Y_CROSS"
        },
        {
            id: "m_q14_05",
            questionText: "5) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 3 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: y = p(x) માટે x-અક્ષને છેદતાં બિંદુઓ ગણવા.\nસ્ટેપ 2: વક્ર આલેખ x-અક્ષને કુલ 3 બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 3 છે — વિધાન ખરું છે.",
            graphPattern: "Q05_Y_EQ_PX_THREE_X_WAVE"
        },
        {
            id: "m_q14_06",
            questionText: "6) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: y = p(x) નો આલેખ x-અક્ષને કેટલી વાર છેદે છે તે ગણવું.\nસ્ટેપ 2: આપેલ વક્ર x-અક્ષને કુલ 4 બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 4 થાય, 1 નહીં — વિધાન ખોટું છે.",
            graphPattern: "Q06_Y_EQ_PX_FOUR_X_WAVE"
        },
        {
            id: "m_q14_07",
            questionText: "7) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 2 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: y = p(x) માટે x-અક્ષને છેદતાં બિંદુઓની સંખ્યા ગણવી.\nસ્ટેપ 2: આલેખ x-અક્ષને 2 બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી p(x) ના શૂન્યોની સંખ્યા 2 છે — વિધાન ખરું છે.",
            graphPattern: "Q07_Y_EQ_PX_TWO_X_PARABOLA"
        },
        {
            id: "m_q14_08",
            questionText: "8) આકૃતિમાં કોઈ બહુપદી x = p(y) નો આલેખ આપેલ છે. આ કિસ્સામાં p(y) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બહુપદી x = p(y) હોવાથી y-અક્ષને છેદતાં બિંદુઓ ગણવા.\nસ્ટેપ 2: આલેખ y-અક્ષને કુલ 3 બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 3 છે, 1 નહીં — વિધાન ખોટું છે.",
            graphPattern: "Q08_X_EQ_PY_THREE_Y_WAVE"
        },
        {
            id: "m_q14_09",
            questionText: "9) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: y = p(x) માટે x-અક્ષ સાથેનાં સામાન્ય બિંદુઓ ગણવા.\nસ્ટેપ 2: પરવલય x-અક્ષને બરાબર 1 બિંદુએ સ્પર્શે છે.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 1 છે — વિધાન ખરું છે.",
            graphPattern: "Q09_Y_EQ_PX_ONE_X_TOUCH"
        },
        {
            id: "m_q14_10",
            questionText: "10) આકૃતિમાં કોઈ બહુપદી x = p(y) નો આલેખ આપેલ છે. આ કિસ્સામાં p(y) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બહુપદી x = p(y) માટે y-અક્ષને છેદતાં બિંદુઓ ગણવા.\nસ્ટેપ 2: ઊભી રેખા y-અક્ષને સમાંતર હોવાથી y-અક્ષને એકપણ બિંદુમાં છેદતી નથી.\nસ્ટેપ 3: તેથી શૂન્યોની સંખ્યા 0 છે, 1 નહીં — વિધાન ખોટું છે.",
            graphPattern: "Q10_X_EQ_PY_ZERO_Y_LINE"
        },
        {
            id: "m_q14_11",
            questionText: "11) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 2 છે. (March-2024)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બહુપદી y = p(x) માટે x-અક્ષને છેદતાં બિંદુઓ ગણવા.\nસ્ટેપ 2: આલેખ x-અક્ષને 2 બિંદુઓમાં છેદે છે.\nસ્ટેપ 3: તેથી p(x) ના શૂન્યોની સંખ્યા 2 છે — વિધાન ખરું છે.",
            graphPattern: "Q11_Y_EQ_PX_TWO_X_PARABOLA"
        },
        {
            id: "m_q14_12",
            questionText: "12) આકૃતિમાં કોઈ બહુપદી y = p(x) નો આલેખ આપેલ છે. આ કિસ્સામાં p(x) ના શૂન્યોની સંખ્યા 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બહુપદી y = p(x) માટે x-અક્ષને સ્પર્શતું/છેદતું બિંદુ જોવું.\nસ્ટેપ 2: આલેખ x-અક્ષને માત્ર 1 બિંદુએ સ્પર્શે છે.\nસ્ટેપ 3: તેથી p(x) ના શૂન્યોની સંખ્યા 1 છે — વિધાન ખરું છે.",
            graphPattern: "Q12_Y_EQ_PX_ONE_X_RIGHT_TOUCH"
        },
        {
            id: "m_q14_13",
            questionText: "13) દ્વિઘાત બહુપદી ax^2 + bx + c, (a ≠ 0) માટે જો a > 0 હોય, તો બહુપદીનો આલેખ ઉપરની તરફ ખુલ્લો પરવલય મળે. (June-2026)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: દ્વિઘાત બહુપદી ax^2 + bx + c માં x^2 નો સહગુણક a > 0 (ધન) હોય, તો આલેખ ઉપરની તરફ ખુલ્લો પરવલય (∪ આકાર) મળે છે.\nસ્ટેપ 2: જો a < 0 હોય, તો નીચેની તરફ ખુલ્લો પરવલય મળે.\nસ્ટેપ 3: તેથી આપેલ વિધાન ખરું છે."
        },
        {
            id: "m_q14_14",
            questionText: "14) \\sqrt{3}x + 5 એ સુરેખ બહુપદી છે. (March-2025)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: આપેલ બહુપદી \\sqrt{3}x + 5 માં ચલ x ની મહત્તમ ઘાત 1 છે.\nસ્ટેપ 2: 1 ઘાતવાળી બહુપદી (ax + b, જ્યાં a ≠ 0) ને સુરેખ બહુપદી કહેવાય.\nસ્ટેપ 3: તેથી આપેલ વિધાન ખરું છે."
        },
        {
            id: "m_q14_15",
            questionText: "15) ત્રિઘાત બહુપદી P(x) = x^3 + x ને ત્રણ વાસ્તવિક શૂન્ય છે. (June-2025)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શૂન્ય શોધવા P(x) = 0 મૂકતાં x^3 + x = 0 ⇒ x(x^2 + 1) = 0.\nસ્ટેપ 2: અહીં x = 0 વાસ્તવિક શૂન્ય છે, પરંતુ x^2 + 1 = 0 ⇒ x^2 = -1 નો કોઈ વાસ્તવિક ઉકેલ નથી.\nસ્ટેપ 3: તેથી P(x) = x^3 + x ને માત્ર 1 જ વાસ્તવિક શૂન્ય છે, 3 નહીં — વિધાન ખોટું છે."
        }
    ]
}

const mathsPrashna15Chapter: QuizChapter = {
    id: "maths_q15",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 15",
    title: "દ્વિચલ સુરેખ સમીકરણયુગ્મ (ખરા-ખોટા)",
    subtitle: "પ્રકરણ 3 • 24 ખરા-ખોટા પ્રશ્નો",
    questionTypeLabel: "ખરા-ખોટા",
    questions: [
        {
            id: "m_q15_01",
            questionText: "1) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય, તો તેના અનન્ય ઉકેલ હોય છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: શરત \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય ત્યારે બંને રેખાઓ એક જ બિંદુમાં છેદે છે.\nસ્ટેપ 2: તેથી સમીકરણયુગ્મને માત્ર એક (અનન્ય) ઉકેલ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_02",
            questionText: "2) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોય, તો તેના અનંત ઉકેલ હોય છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} શરત સમાંતર રેખાઓ દર્શાવે છે.\nસ્ટેપ 2: સમાંતર રેખાઓ ક્યારેય છેદતી ન હોવાથી ઉકેલ મળતો નથી (ઉકેલ નથી).\nસ્ટેપ 3: તેથી અનંત ઉકેલનું વિધાન ખોટું છે."
        },
        {
            id: "m_q15_03",
            questionText: "3) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય, તો તેના અનન્ય ઉકેલ હોય છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય ત્યારે બંને રેખાઓ સંપાતી હોય છે.\nસ્ટેપ 2: સંપાતી રેખાઓને અનંત ઉકેલ હોય છે, અનન્ય નહીં.\nસ્ટેપ 3: તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q15_04",
            questionText: "4) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ છેદતી રેખાઓ હોય છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} ≠ \\frac{b_1}{b_2} હોય ત્યારે બંને રેખાઓના ઢાળ જુદા હોય છે.\nસ્ટેપ 2: તેથી આલેખ પર પરસ્પર છેદતી રેખાઓ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_05",
            questionText: "5) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ સમાંતર રેખાઓ હોય છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: શરત \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} સમાન ઢાળ અને ભિન્ન અચળ પદ દર્શાવે છે.\nસ્ટેપ 2: તેથી આલેખાત્મક સ્વરૂપ સમાંતર રેખાઓ હોય — વિધાન ખરું છે."
        },
        {
            id: "m_q15_06",
            questionText: "6) દ્વિચલ સુરેખ સમીકરણ યુગ્મમાં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય, તો તેનું આલેખાત્મક સ્વરૂપ સમાંતર રેખાઓ હોય છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} હોય ત્યારે આલેખ સંપાતી રેખાઓ હોય છે, સમાંતર નહીં.\nસ્ટેપ 2: તેથી આપેલ વિધાન ખોટું છે."
        },
        {
            id: "m_q15_07",
            questionText: "7) સમીકરણ 2x + 3y = 5 અને 4x + 6y - 10 = 0 ને અનંત ઉકેલ છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમીકરણ 2x + 3y - 5 = 0 અને 4x + 6y - 10 = 0 માટે:\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{2}{4} = \\frac{1}{2}, \\frac{b_1}{b_2} = \\frac{3}{6} = \\frac{1}{2}, \\frac{c_1}{c_2} = \\frac{-5}{-10} = \\frac{1}{2}.\nસ્ટેપ 3: ત્રણેય ગુણોત્તર સમાન હોવાથી અનંત ઉકેલ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_08",
            questionText: "8) સમીકરણ 2x + y = 0 અને 3x + 4y - 20 = 0 ને અનન્ય ઉકેલ છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં \\frac{a_1}{a_2} = \\frac{2}{3} અને \\frac{b_1}{b_2} = \\frac{1}{4}.\nસ્ટેપ 2: \\frac{2}{3} ≠ \\frac{1}{4} હોવાથી રેખાઓ છેદતી મળે છે.\nસ્ટેપ 3: તેથી અનન્ય ઉકેલ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_09",
            questionText: "9) સમીકરણ 9x + 3y + 12 = 0 અને 18x + 6y + 24 = 0 ને ઉકેલ નથી.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ગુણોત્તરો \\frac{a_1}{a_2} = \\frac{9}{18} = \\frac{1}{2}, \\frac{b_1}{b_2} = \\frac{3}{6} = \\frac{1}{2}, \\frac{c_1}{c_2} = \\frac{12}{24} = \\frac{1}{2}.\nસ્ટેપ 2: ત્રણેય ગુણોત્તર સમાન હોવાથી સમીકરણયુગ્મને અનંત ઉકેલ છે ('ઉકેલ નથી' નહીં).\nસ્ટેપ 3: તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q15_10",
            questionText: "10) સમીકરણ 6x - 3y + 10 = 0 અને 2x - y + 9 = 0 ને ઉકેલ નથી.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: \\frac{a_1}{a_2} = \\frac{6}{2} = 3, \\frac{b_1}{b_2} = \\frac{-3}{-1} = 3, \\frac{c_1}{c_2} = \\frac{10}{9}.\nસ્ટેપ 2: અહીં \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોવાથી સમાંતર રેખાઓ મળે છે અને કોઈ ઉકેલ નથી.\nસ્ટેપ 3: તેથી વિધાન ખરું છે."
        },
        {
            id: "m_q15_11",
            questionText: "11) જો 2x + 3y = 7 અને 3x + 2y = 3 હોય, તો x - y = -2 થાય.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ સમીકરણમાંથી બીજું બાદ કરતાં: (2x + 3y) - (3x + 2y) = 7 - 3 ⇒ -x + y = 4.\nસ્ટેપ 2: બંને બાજુ -1 વડે ગુણતાં x - y = -4 મળે છે (-2 નહીં).\nસ્ટેપ 3: તેથી આપેલ વિધાન ખોટું છે."
        },
        {
            id: "m_q15_12",
            questionText: "12) જો 13x + 19y = 90 અને 19x + 13y = 70 હોય, તો x + y = 10 થાય.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બંને સમીકરણોનો સરવાળો કરતાં: (13 + 19)x + (19 + 13)y = 90 + 70.\nસ્ટેપ 2: 32x + 32y = 160 ⇒ 32(x + y) = 160 ⇒ x + y = \\frac{160}{32} = 5.\nસ્ટેપ 3: અહીં 10 આપેલ હોવાથી વિધાન ખોટું છે."
        },
        {
            id: "m_q15_13",
            questionText: "13) જો x = 2 અને y = 3 એ સુરેખ સમીકરણ 5x - 3y = k નો એક ઉકેલ હોય, તો k = 1 થાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમીકરણ 5x - 3y = k માં x = 2 અને y = 3 મૂકતાં:\nસ્ટેપ 2: k = 5(2) - 3(3) = 10 - 9 = 1.\nસ્ટેપ 3: તેથી k = 1 વિધાન ખરું છે."
        },
        {
            id: "m_q15_14",
            questionText: "14) જો રેખાઓ એક જ બિંદુમાં છેદે, તો તે સમીકરણયુગ્મને અનન્ય ઉકેલ મળે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બે રેખાઓનું છેદબિંદુ એ બંને સમીકરણોનો સામાન્ય ઉકેલ હોય છે.\nસ્ટેપ 2: એક જ બિંદુમાં છેદતી હોવાથી માત્ર એક (અનન્ય) ઉકેલ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_15",
            questionText: "15) જો રેખાઓ સમાંતર હોય, તો સમીકરણયુગ્મને કોઈ ઉકેલ મળતા નથી.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમાંતર રેખાઓ એકબીજાને ક્યારેય છેદતી નથી.\nસ્ટેપ 2: તેથી કોઈ સામાન્ય બિંદુ (ઉકેલ) મળતું નથી — વિધાન ખરું છે."
        },
        {
            id: "m_q15_16",
            questionText: "16) જો રેખા સંપાતી હોય, તો સમીકરણયુગ્મને અનંત ઉકેલ મળે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સંપાતી રેખાઓ એકબીજા પર જ આવેલી હોય છે.\nસ્ટેપ 2: રેખા પરનાં અસંખ્ય બિંદુઓ સામાન્ય હોવાથી અનંત ઉકેલ મળે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_17",
            questionText: "17) જો સમીકરણયુગ્મના ઉકેલ મળે, તો તે સુસંગત કહેવાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: જે સમીકરણયુગ્મને ઓછામાં ઓછો એક ઉકેલ (અનન્ય અથવા અનંત) મળે તેને સુસંગત સમીકરણયુગ્મ કહેવાય.\nસ્ટેપ 2: તેથી વિધાન ખરું છે."
        },
        {
            id: "m_q15_18",
            questionText: "18) જો રેખાઓ એક જ બિંદુમાં છેદે, તો તે સમીકરણયુગ્મ સુસંગત કહેવાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: એક જ બિંદુમાં છેદતી રેખાઓને અનન્ય ઉકેલ મળે છે.\nસ્ટેપ 2: ઉકેલ મળતો હોવાથી સમીકરણયુગ્મ સુસંગત કહેવાય — વિધાન ખરું છે."
        },
        {
            id: "m_q15_19",
            questionText: "19) જો રેખાઓ સમાંતર હોય, તો તે સમીકરણયુગ્મ સુસંગત કહેવાય.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમાંતર રેખાઓને કોઈ ઉકેલ મળતો નથી.\nસ્ટેપ 2: ઉકેલ ન મળતો હોવાથી તે અસંગત (સુસંગત નહીં) કહેવાય — વિધાન ખોટું છે."
        },
        {
            id: "m_q15_20",
            questionText: "20) જો રેખા સંપાતી હોય, તો તે સમીકરણયુગ્મ સુસંગત કહેવાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સંપાતી રેખાઓને અનંત ઉકેલ મળે છે.\nસ્ટેપ 2: તેથી સમીકરણયુગ્મ સુસંગત (અને અવલંબી) કહેવાય — વિધાન ખરું છે."
        },
        {
            id: "m_q15_21",
            questionText: "21) દ્વિચલ સુરેખ સમીકરણ યુગ્મ 2x + 3y = 12 અને 3x + 2y = 18 હોય, તો x + y = 5 થાય. (March-2024)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: બંને સમીકરણોનો સરવાળો કરતાં: (2x + 3y) + (3x + 2y) = 12 + 18.\nસ્ટેપ 2: 5x + 5y = 30 ⇒ 5(x + y) = 30 ⇒ x + y = \\frac{30}{5} = 6.\nસ્ટેપ 3: x + y = 6 ≠ 5 હોવાથી આપેલ વિધાન ખોટું છે."
        },
        {
            id: "m_q15_22",
            questionText: "22) જે સમીકરણયુગ્મના સમીકરણો અવલંબી હોય, તો સમીકરણો સુસંગત હોય છે જ. (June-2025)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અવલંબી સુરેખ સમીકરણયુગ્મ સંપાતી રેખાઓ દર્શાવે છે.\nસ્ટેપ 2: તેના અનંત ઉકેલ મળતા હોવાથી તે સુસંગત હોય જ છે — વિધાન ખરું છે."
        },
        {
            id: "m_q15_23",
            questionText: "23) દ્વિચલ સુરેખ સમીકરણયુગ્મ x + 2y - 4 = 0 અને 2x + 4y - 12 = 0 નો આલેખ પરસ્પર છેદતી રેખાઓ મળે છે. (June-2026)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ગુણોત્તરો \\frac{a_1}{a_2} = \\frac{1}{2}, \\frac{b_1}{b_2} = \\frac{2}{4} = \\frac{1}{2}, \\frac{c_1}{c_2} = \\frac{-4}{-12} = \\frac{1}{3}.\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોવાથી આલેખ સમાંતર રેખાઓ મળે છે, છેદતી રેખાઓ નહીં.\nસ્ટેપ 3: તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q15_24",
            questionText: "24) સુરેખ સમીકરણ યુગ્મ x - y = 8 અને 3x - 3y = 16 સુસંગત છે. (March-2026)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ગુણોત્તરો \\frac{a_1}{a_2} = \\frac{1}{3}, \\frac{b_1}{b_2} = \\frac{-1}{-3} = \\frac{1}{3}, \\frac{c_1}{c_2} = \\frac{-8}{-16} = \\frac{1}{2}.\nસ્ટેપ 2: \\frac{a_1}{a_2} = \\frac{b_1}{b_2} ≠ \\frac{c_1}{c_2} હોવાથી સમાંતર રેખાઓ મળે અને ઉકેલ નથી.\nસ્ટેપ 3: તેથી આ યુગ્મ અસંગત છે, સુસંગત નહીં — વિધાન ખોટું છે."
        }
    ]
}

const mathsPrashna16Chapter: QuizChapter = {
    id: "maths_q16",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 16",
    title: "સંભાવના (ખરા-ખોટા)",
    subtitle: "પ્રકરણ 14 • 23 ખરા-ખોટા પ્રશ્નો",
    questionTypeLabel: "ખરા-ખોટા",
    questions: [
        {
            id: "m_q16_01",
            questionText: "1) ગણિતની પરીક્ષામાં તમને 80 માંથી 80 ગુણ મળે તેની સંભાવના \\frac{1}{81} હોય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: 80 ગુણના પ્રશ્નપત્રમાં 0 થી 80 સુધીના કુલ 81 શક્ય ગુણ હોય છે.\nસ્ટેપ 2: 80 ગુણ મેળવવાનું સાનુકૂળ પરિણામ 1 છે.\nસ્ટેપ 3: તેથી P(E) = \\frac{1}{81} — વિધાન ખરું છે."
        },
        {
            id: "m_q16_02",
            questionText: "2) પરસ્પર પૂરક હોય તેવી ઘટનાઓની સંભાવનાનો સરવાળો 1 થાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પૂરક ઘટનાઓ માટે P(E) + P(\\bar{E}) = 1 થાય છે.\nસ્ટેપ 2: તેથી આપેલ વિધાન ખરું છે."
        },
        {
            id: "m_q16_03",
            questionText: "3) કોઈ વાસ્તવિક સંખ્યાનો વર્ગ ઋણ નથી તે ઘટનાની સંભાવના 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: દરેક વાસ્તવિક સંખ્યાનો વર્ગ હંમેશા 0 કે ધન (≥ 0) હોય છે, ક્યારેય ઋણ હોતો નથી.\nસ્ટેપ 2: આ ચોક્કસ ઘટના હોવાથી તેની સંભાવના 1 થાય — વિધાન ખરું છે."
        },
        {
            id: "m_q16_04",
            questionText: "4) જે જન્મે તે મૃત્યુ પામે તે ઘટનાની સંભાવના 0 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: જે જન્મે તે મૃત્યુ પામે તે ચોક્કસ ઘટના છે.\nસ્ટેપ 2: ચોક્કસ ઘટનાની સંભાવના 1 હોય છે, 0 નહીં — વિધાન ખોટું છે."
        },
        {
            id: "m_q16_05",
            questionText: "5) સૂર્ય પશ્ચિમમાં આથમે તે ઘટનાની સંભાવના 0 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સૂર્ય પશ્ચિમમાં આથમે તે ચોક્કસ ઘટના છે.\nસ્ટેપ 2: તેની સંભાવના 1 છે, 0 નહીં — વિધાન ખોટું છે."
        },
        {
            id: "m_q16_06",
            questionText: "6) સૂર્ય પૂર્વમાં ઊગે તે ઘટનાની સંભાવના 0 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સૂર્ય પૂર્વમાં ઊગે તે ચોક્કસ ઘટના છે.\nસ્ટેપ 2: તેની સંભાવના 1 છે, 0 નહીં — વિધાન ખોટું છે."
        },
        {
            id: "m_q16_07",
            questionText: "7) -5 એ પ્રાકૃતિક સંખ્યા હોય તે ઘટનાની સંભાવના 1 છે.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રાકૃતિક સંખ્યાઓ 1, 2, 3, ... ધન હોય છે; -5 ઋણ પૂર્ણાંક છે.\nસ્ટેપ 2: આ અશક્ય ઘટના હોવાથી તેની સંભાવના 0 થાય, 1 નહીં — વિધાન ખોટું છે."
        },
        {
            id: "m_q16_08",
            questionText: "8) એક સપ્તાહમાં આઠ દિવસ હોવાની સંભાવના 0 હોય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: એક સપ્તાહમાં 7 દિવસ હોય છે, 8 દિવસ શક્ય નથી.\nસ્ટેપ 2: અશક્ય ઘટનાની સંભાવના 0 હોય — વિધાન ખરું છે."
        },
        {
            id: "m_q16_09",
            questionText: "9) સમતોલ પાસા પર અંક 7 આવે તેની સંભાવના 0 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર અંક 1 થી 6 જ હોય છે, 7 અંક આવવો અશક્ય છે.\nસ્ટેપ 2: તેથી તેની સંભાવના 0 છે — વિધાન ખરું છે."
        },
        {
            id: "m_q16_10",
            questionText: "10) અશક્ય ઘટનાની પૂરક ઘટનાની સંભાવના 1 થાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અશક્ય ઘટનાની સંભાવના 0 છે.\nસ્ટેપ 2: તેની પૂરક ઘટનાની સંભાવના = 1 - 0 = 1 — વિધાન ખરું છે."
        },
        {
            id: "m_q16_11",
            questionText: "11) એક અંકની પ્રાકૃતિક સંખ્યાઓમાંથી એક સંખ્યા પસંદ કરતાં તે યુગ્મ હોવાની સંભાવના \\frac{4}{9} છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: એક અંકની પ્રાકૃતિક સંખ્યાઓ: {1, 2, 3, 4, 5, 6, 7, 8, 9} → કુલ 9.\nસ્ટેપ 2: તેમાંથી યુગ્મ સંખ્યાઓ: {2, 4, 6, 8} → સાનુકૂળ 4.\nસ્ટેપ 3: સંભાવના = \\frac{4}{9} — વિધાન ખરું છે."
        },
        {
            id: "m_q16_12",
            questionText: "12) પ્રયોગની તમામ મૂળભૂત પ્રાથમિક ઘટનાઓની સંભાવનાઓનો સરવાળો 0 થાય.",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રયોગની તમામ પ્રાથમિક ઘટનાઓની સંભાવનાઓનો સરવાળો હંમેશા 1 થાય છે, 0 નહીં.\nસ્ટેપ 2: તેથી વિધાન ખોટું છે."
        },
        {
            id: "m_q16_13",
            questionText: "13) ઘટનાની સંભાવના ઋણ ન હોઈ શકે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કોઈ પણ ઘટનાની સંભાવના 0 ≤ P(E) ≤ 1 હોય છે.\nસ્ટેપ 2: તેથી સંભાવના ક્યારેય ઋણ ન હોઈ શકે — વિધાન ખરું છે."
        },
        {
            id: "m_q16_14",
            questionText: "14) ઘટના E ની સંભાવના + ઘટના 'E નહીં' ની સંભાવનાનો સરવાળો 1 છે. (March-2025)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ઘટના E અને 'E નહીં' (\\bar{E}) પરસ્પર પૂરક ઘટનાઓ છે.\nસ્ટેપ 2: P(E) + P(\\bar{E}) = 1 — વિધાન ખરું છે."
        },
        {
            id: "m_q16_15",
            questionText: "15) એક સમતોલ સિક્કાને ત્રણ વખત ઉછાળતા ઓછામાં ઓછી બે છાપ મળવાની સંભાવના \\frac{1}{2} થાય.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: કુલ પરિણામો = 8: {HHH, HHT, HTH, THH, HTT, THT, TTH, TTT}.\nસ્ટેપ 2: ઓછામાં ઓછી બે છાપ: {HHH, HHT, HTH, THH} = 4 પરિણામો.\nસ્ટેપ 3: સંભાવના = \\frac{4}{8} = \\frac{1}{2} — વિધાન ખરું છે."
        },
        {
            id: "m_q16_16",
            questionText: "16) સમતોલ પાસા પર અંક 4 આવવાની સંભાવના \\frac{1}{6} છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાસા પર કુલ 6 પરિણામો {1, 2, 3, 4, 5, 6} છે.\nસ્ટેપ 2: અંક 4 માટે સાનુકૂળ પરિણામ 1 છે ⇒ સંભાવના = \\frac{1}{6} — વિધાન ખરું છે."
        },
        {
            id: "m_q16_17",
            questionText: "17) અશક્ય ઘટનાની સંભાવના શૂન્ય છે. (March-2024)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: જે ઘટના બનવી શક્ય જ નથી તે અશક્ય ઘટના કહેવાય અને તેની સંભાવના 0 હોય છે.\nસ્ટેપ 2: તેથી વિધાન ખરું છે."
        },
        {
            id: "m_q16_18",
            questionText: "18) ચોક્કસ ઘટનાની સંભાવના 1 છે. (March-2026)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: જે ઘટના નિશ્ચિતપણે બને જ છે તે ચોક્કસ ઘટનાની સંભાવના 1 હોય છે.\nસ્ટેપ 2: તેથી વિધાન ખરું છે."
        },
        {
            id: "m_q16_19",
            questionText: "19) સૂર્ય પશ્ચિમમાં આથમે છે. તેની સંભાવના 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સૂર્ય પશ્ચિમમાં આથમે છે તે કુદરતી ચોક્કસ ઘટના છે.\nસ્ટેપ 2: ચોક્કસ ઘટનાની સંભાવના 1 છે — વિધાન ખરું છે."
        },
        {
            id: "m_q16_20",
            questionText: "20) સૂર્ય પૂર્વમાં ઊગે છે. તે ઘટનાની સંભાવના 1 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સૂર્ય પૂર્વમાં ઊગે છે તે ચોક્કસ ઘટના છે.\nસ્ટેપ 2: ચોક્કસ ઘટનાની સંભાવના 1 છે — વિધાન ખરું છે."
        },
        {
            id: "m_q16_21",
            questionText: "21) જો P(E) = 0.05 હોય, તો 'E- નહીં' ની સંભાવના 0.95 છે.",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પૂરક ઘટનાનું સૂત્ર P(\\bar{E}) = 1 - P(E).\nસ્ટેપ 2: P(\\bar{E}) = 1 - 0.05 = 0.95 — વિધાન ખરું છે."
        },
        {
            id: "m_q16_22",
            questionText: "22) લીપવર્ષમાં 53 રવિવાર આવવાની સંભાવના \\frac{1}{7} છે. (June-2026)",
            options: tfOptions,
            correctIndex: 1,
            explanation: "સ્ટેપ 1: લીપવર્ષમાં 366 દિવસ હોય છે = 52 અઠવાડિયા + 2 વધારાના દિવસો.\nસ્ટેપ 2: બે વધારાના દિવસોની 7 જોડીઓ પૈકી 2 જોડીઓ (શની-રવિ, રવિ-સોમ) માં રવિવાર આવે છે.\nસ્ટેપ 3: તેથી સાચી સંભાવના \\frac{2}{7} થાય, \\frac{1}{7} નહીં — વિધાન ખોટું છે."
        },
        {
            id: "m_q16_23",
            questionText: "23) કોઈ પણ ઘટનાની સંભાવના ફક્ત 0 અને 1 ની વચ્ચેની જ હોય છે. (June-2025)",
            options: tfOptions,
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સંભાવનાના મૂળભૂત નિયમ અનુસાર કોઈ પણ ઘટના E માટે 0 ≤ P(E) ≤ 1 હોય છે.\nસ્ટેપ 2: અશક્ય ઘટના માટે 0, ચોક્કસ ઘટના માટે 1 અને અન્ય ઘટનાઓ માટે 0 થી 1 વચ્ચે હોય છે — વિધાન ખરું છે."
        }
    ]
}

// From MathsPrashna17To18.kt
const mathsPrashna17Chapter: QuizChapter = {
    id: "maths_q17",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 17",
    title: "સમાંતર શ્રેણી (એક વાક્યમાં જવાબ)",
    subtitle: "પ્રકરણ 5 • 17 એક વાક્યમાં જવાબ",
    questionTypeLabel: "એક વાક્યમાં જવાબ",
    questions: [
        {
            id: "m_q17_01",
            questionText: "1) 2, 4, 8, 16, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "ફક્ત પ્રથમ બે પદ સમાંતર છે", "નક્કી ન થઈ શકે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ક્રમિક પદોનો તફાવત: a_2 - a_1 = 4 - 2 = 2.\nસ્ટેપ 2: a_3 - a_2 = 8 - 4 = 4.\nસ્ટેપ 3: અહીં 2 ≠ 4 હોવાથી સામાન્ય તફાવત સમાન નથી, તેથી સમાંતર શ્રેણી નથી."
        },
        {
            id: "m_q17_02",
            questionText: "2) 0.2, 0.22, 0.222, 0.2222, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "સામાન્ય તફાવત 0.2 છે", "સામાન્ય તફાવત 0.02 છે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: a_2 - a_1 = 0.22 - 0.2 = 0.02.\nસ્ટેપ 2: a_3 - a_2 = 0.222 - 0.22 = 0.002.\nસ્ટેપ 3: 0.02 ≠ 0.002 હોવાથી તફાવત સમાન નથી, તેથી સમાંતર શ્રેણી નથી."
        },
        {
            id: "m_q17_03",
            questionText: "3) 1, 3, 9, 27, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "તફાવત 2 છે", "તફાવત 3 છે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: a_2 - a_1 = 3 - 1 = 2, જ્યારે a_3 - a_2 = 9 - 3 = 6.\nસ્ટેપ 2: ક્રમિક તફાવત સમાન ન હોવાથી સમાંતર શ્રેણી નથી."
        },
        {
            id: "m_q17_04",
            questionText: "4) a, 2a, 3a, 4a, ... સમાંતર શ્રેણી છે કે નહીં? (March-2024)",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "ફક્ત a > 0 માટે જ", "માહિતી અધૂરી છે"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: a_2 - a_1 = 2a - a = a.\nસ્ટેપ 2: a_3 - a_2 = 3a - 2a = a અને a_4 - a_3 = 4a - 3a = a.\nસ્ટેપ 3: દરેક જગ્યાએ તફાવત a સમાન હોવાથી સમાંતર શ્રેણી છે."
        },
        {
            id: "m_q17_05",
            questionText: "5) a, a^2, a^3, a^4, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "તફાવત a^2 છે", "તફાવત 2a છે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: a_2 - a_1 = a^2 - a = a(a - 1).\nસ્ટેપ 2: a_3 - a_2 = a^3 - a^2 = a^2(a - 1).\nસ્ટેપ 3: સામાન્ય તફાવત અચળ ન હોવાથી સમાંતર શ્રેણી નથી."
        },
        {
            id: "m_q17_06",
            questionText: "6) \\sqrt{2}, \\sqrt{8}, \\sqrt{18}, \\sqrt{32}, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "તફાવત 2 છે", "તફાવત \\sqrt{6} છે"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પદોને સરળ સ્વરૂપે લખતાં: \\sqrt{2}, 2\\sqrt{2}, 3\\sqrt{2}, 4\\sqrt{2}, ...\nસ્ટેપ 2: દરેક ક્રમિક પદ વચ્ચેનો તફાવત = \\sqrt{2} સમાન છે.\nસ્ટેપ 3: તેથી આ સમાંતર શ્રેણી છે."
        },
        {
            id: "m_q17_07",
            questionText: "7) સમાંતર શ્રેણી 10, 8, 6, 4, ... નું પ્રથમ પદ અને તફાવત શોધો.",
            options: ["a = 10 અને d = 2", "a = 10 અને d = -2", "a = 8 અને d = -2", "a = 4 અને d = 2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ પદ a = 10.\nસ્ટેપ 2: સામાન્ય તફાવત d = a_2 - a_1 = 8 - 10 = -2."
        },
        {
            id: "m_q17_08",
            questionText: "8) સમાંતર શ્રેણી -11, -15, -19, -23, ... નો સામાન્ય તફાવત શોધો.",
            options: ["4", "-4", "-11", "11"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ પદ a = -11.\nસ્ટેપ 2: સામાન્ય તફાવત d = a_2 - a_1 = -15 - (-11) = -15 + 11 = -4."
        },
        {
            id: "m_q17_09",
            questionText: "9) સમાંતર શ્રેણીનું n મું પદ શોધવાનું સૂત્ર જણાવો. (June-2025)",
            options: ["a_n = a + (n - 1)d", "a_n = a - (n - 1)d", "a_n = a + nd", "a_n = \\frac{n}{2}(a + l)"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પ્રથમ પદ a અને સામાન્ય તફાવત d હોય તેવી સમાંતર શ્રેણીનું n મું પદ:\nસ્ટેપ 2: a_n = a + (n - 1)d."
        },
        {
            id: "m_q17_10",
            questionText: "10) સમાંતર શ્રેણીના n પદોના સરવાળાનું સૂત્ર જણાવો.",
            options: ["S_n = n(2a + (n - 1)d)", "S_n = \\frac{n}{2}(2a + (n - 1)d)", "S_n = \\frac{n}{2}(a + (n - 1)d)", "S_n = \\frac{n}{2}(2a - (n - 1)d)"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સમાંતર શ્રેણીના પ્રથમ n પદોનો સરવાળો:\nસ્ટેપ 2: S_n = \\frac{n}{2}[2a + (n - 1)d]."
        },
        {
            id: "m_q17_11",
            questionText: "11) 2, 2, 2, 2, ... સમાંતર શ્રેણી છે કે નહીં?",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "માત્ર એક પદ શ્રેણી છે", "નક્કી થઈ શકે નહીં"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ક્રમિક પદોનો તફાવત d = 2 - 2 = 0 છે, જે દરેક વખતે અચળ (0) છે.\nસ્ટેપ 2: તેથી 2, 2, 2, 2, ... એ d = 0 વાળી સમાંતર શ્રેણી છે."
        },
        {
            id: "m_q17_12",
            questionText: "12) સમાંતર શ્રેણીમાં 2, k, 26 એ ત્રણ ક્રમિક પદો છે, તો k ની કિંમત શોધો.",
            options: ["12", "14", "16", "24"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ત્રણ ક્રમિક પદો માટે k - 2 = 26 - k.\nસ્ટેપ 2: 2k = 28 ⇒ k = \\frac{28}{2} = 14."
        },
        {
            id: "m_q17_13",
            questionText: "13) સમાંતર શ્રેણીમાં પ્રથમ પદ અને સામાન્ય તફાવતને કઈ સંજ્ઞા વડે દર્શાવાય છે?",
            options: ["પ્રથમ પદ: a, સામાન્ય તફાવત: d", "પ્રથમ પદ: d, સામાન્ય તફાવત: a", "પ્રથમ પદ: n, સામાન્ય તફાવત: l", "પ્રથમ પદ: S, સામાન્ય તફાવત: n"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમાંતર શ્રેણીમાં પ્રથમ પદને 'a' (અથવા a_1) અને સામાન્ય તફાવતને 'd' વડે દર્શાવાય છે."
        },
        {
            id: "m_q17_14",
            questionText: "14) સમાંતર શ્રેણીમાં a = 7, d = 3, n = 8 હોય, તો a_n શોધો.",
            options: ["25", "28", "31", "21"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સૂત્ર a_n = a + (n - 1)d.\nસ્ટેપ 2: a_8 = 7 + (8 - 1) × 3 = 7 + 7 × 3 = 7 + 21 = 28."
        },
        {
            id: "m_q17_15",
            questionText: "15) 1, 1, 1, 2, 2, 2, 3, 3, 3, ... સમાંતર શ્રેણી છે કે નહીં? (March-2025)",
            options: ["સમાંતર શ્રેણી છે", "સમાંતર શ્રેણી નથી", "તફાવત 1 છે", "તફાવત 0 છે"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: a_2 - a_1 = 1 - 1 = 0, પરંતુ a_4 - a_3 = 2 - 1 = 1.\nસ્ટેપ 2: તફાવત સમાન ન હોવાથી તે સમાંતર શ્રેણી નથી."
        },
        {
            id: "m_q17_16",
            questionText: "16) જો n = 10, a = 5 અને a_n = 15 હોય, તો S_n નું મૂલ્ય જણાવો. (June-2026)",
            options: ["75", "100", "150", "200"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: સૂત્ર S_n = \\frac{n}{2}(a + a_n).\nસ્ટેપ 2: S_{10} = \\frac{10}{2}(5 + 15) = 5 × 20 = 100."
        },
        {
            id: "m_q17_17",
            questionText: "17) પ્રથમ 50 ધન પૂર્ણાંક સંખ્યાઓનો સરવાળો શોધો. (March-2026)",
            options: ["1225", "1275", "2550", "1250"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ n ધન પૂર્ણાંકોનો સરવાળો S_n = \\frac{n(n + 1)}{2}.\nસ્ટેપ 2: n = 50 મૂકતાં S_{50} = \\frac{50 × 51}{2} = 25 × 51 = 1275."
        }
    ]
}

const mathsPrashna18Chapter: QuizChapter = {
    id: "maths_q18",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 18",
    title: "વર્તુળ (એક વાક્યમાં જવાબ)",
    subtitle: "પ્રકરણ 10 • 14 એક વાક્યમાં જવાબ",
    questionTypeLabel: "એક વાક્યમાં જવાબ",
    questions: [
        {
            id: "m_q18_01",
            questionText: "1) વર્તુળને બહારના બિંદુમાંથી કેટલા સ્પર્શકો દોરી શકાય?",
            options: ["1", "2", "0", "અસંખ્ય"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળના બહારના ભાગમાં આવેલા કોઈ એક બિંદુમાંથી વર્તુળને વધુમાં વધુ 2 સ્પર્શકો દોરી શકાય છે."
        },
        {
            id: "m_q18_02",
            questionText: "2) વર્તુળની અંદર આવેલા બિંદુમાંથી વર્તુળને કેટલા સ્પર્શક મળે? (March-2024)",
            options: ["0 (શૂન્ય)", "1", "2", "અસંખ્ય"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્તુળની અંદરના બિંદુમાંથી પસાર થતી દરેક રેખા વર્તુળને બે બિંદુઓમાં છેદે છે (છેદિકા બને).\nસ્ટેપ 2: તેથી એકપણ સ્પર્શક ન મળે — જવાબ: 0 (શૂન્ય)."
        },
        {
            id: "m_q18_03",
            questionText: "3) વર્તુળ અને સ્પર્શકના સામાન્ય બિંદુને શું કહે છે?",
            options: ["છેદબિંદુ", "મધ્યબિંદુ", "સ્પર્શબિંદુ", "વર્તુળનું કેન્દ્ર"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળ અને તેના સ્પર્શકના એકમાત્ર સામાન્ય બિંદુને 'સ્પર્શબિંદુ' કહે છે."
        },
        {
            id: "m_q18_04",
            questionText: "4) વર્તુળને વધુમાં વધુ કેટલા સમાંતર સ્પર્શક હોય?",
            options: ["1", "2", "4", "અનંત"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળને એકબીજાને સમાંતર વધુમાં વધુ 2 સ્પર્શકો (વ્યાસના બંને અંત્યબિંદુએ) હોઈ શકે."
        },
        {
            id: "m_q18_05",
            questionText: "5) વર્તુળને બે બિંદુમાં છેદતી રેખાને શું કહે છે?",
            options: ["સ્પર્શક", "જીવા", "છેદિકા", "ત્રિજ્યા"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: જે રેખા વર્તુળને બે ભિન્ન બિંદુઓમાં છેદે તેને વર્તુળની 'છેદિકા' કહેવાય છે."
        },
        {
            id: "m_q18_06",
            questionText: "6) વર્તુળના બે બિંદુઓને જોડતા રેખાખંડને શું કહે છે?",
            options: ["છેદિકા", "જીવા", "સ્પર્શક", "ચાપ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળ પરનાં કોઈ પણ બે બિંદુઓને જોડતા રેખાખંડને વર્તુળની 'જીવા' કહે છે."
        },
        {
            id: "m_q18_07",
            questionText: "7) વર્તુળનો સ્પર્શક વર્તુળને કેટલા બિંદુ(ઓ)માં છેદે છે?",
            options: ["એક (અનન્ય)", "બે", "શૂન્ય", "બે કરતાં વધુ"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વ્યાખ્યા મુજબ વર્તુળનો સ્પર્શક વર્તુળને માત્ર એક (અનન્ય) બિંદુમાં છેદે/સ્પર્શે છે."
        },
        {
            id: "m_q18_08",
            questionText: "8) વર્તુળની છેદિકા વર્તુળને કેટલા બિંદુ(ઓ)માં છેદે છે?",
            options: ["એક", "બે", "ત્રણ", "શૂન્ય"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળની છેદિકા વર્તુળને બરાબર બે ભિન્ન બિંદુઓમાં છેદે છે."
        },
        {
            id: "m_q18_09",
            questionText: "9) વર્તુળની મોટામાં મોટી જીવાને શું કહે છે?",
            options: ["ત્રિજ્યા", "છેદિકા", "વ્યાસ", "સ્પર્શક"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવા એટલે કે 'વ્યાસ' એ વર્તુળની સૌથી મોટી જીવા છે."
        },
        {
            id: "m_q18_10",
            questionText: "10) વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવાને શું કહે છે?",
            options: ["ત્રિજ્યા", "વ્યાસ", "સ્પર્શક", "લંબ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: જે જીવા વર્તુળના કેન્દ્રમાંથી પસાર થાય તેને વર્તુળનો 'વ્યાસ' કહે છે."
        },
        {
            id: "m_q18_11",
            questionText: "11) ચક્રીય ચતુષ્કોણ PQRS માં ∠P : ∠R = 2 : 3 હોય, તો ∠R શોધો. (March-2026)",
            options: ["72°", "108°", "90°", "120°"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ચક્રીય ચતુષ્કોણના સામસામેના ખૂણા પૂરક હોય છે: ∠P + ∠R = 180°.\nસ્ટેપ 2: ધારો કે ∠P = 2x અને ∠R = 3x.\nસ્ટેપ 3: 2x + 3x = 180° ⇒ 5x = 180° ⇒ x = 36°.\nસ્ટેપ 4: તેથી ∠R = 3x = 3 × 36° = 108°."
        },
        {
            id: "m_q18_12",
            questionText: "12) જો બે વર્તુળો બહારથી સ્પર્શતા હોય, તો તેના પર કેટલા સામાન્ય સ્પર્શક દોરી શકાય? (June-2026)",
            options: ["1", "2", "3", "4"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બહારથી સ્પર્શતા બે વર્તુળોને 2 બાહ્ય સામાન્ય સ્પર્શક અને સ્પર્શબિંદુમાંથી પસાર થતો 1 આંતરિક સામાન્ય સ્પર્શક મળે.\nસ્ટેપ 2: કુલ સામાન્ય સ્પર્શકો = 2 + 1 = 3."
        },
        {
            id: "m_q18_13",
            questionText: "13) વર્તુળને કેટલા સ્પર્શક હોય? (March-2025)",
            options: ["1", "2", "અનંત (અસંખ્ય)", "0"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: વર્તુળ પર અનંત બિંદુઓ હોય છે અને દરેક બિંદુએ એક સ્પર્શક દોરી શકાય.\nસ્ટેપ 2: તેથી વર્તુળને અનંત (અસંખ્ય) સ્પર્શકો હોય છે."
        },
        {
            id: "m_q18_14",
            questionText: "14) વર્તુળના સ્પર્શકની વ્યાખ્યા લખો. (June-2025)",
            options: [
                "વર્તુળને માત્ર એક જ બિંદુએ છેદતી રેખાને વર્તુળનો સ્પર્શક કહે છે",
                "વર્તુળને બે બિંદુમાં છેદતી રેખાને વર્તુળનો સ્પર્શક કહે છે",
                "વર્તુળના કેન્દ્રમાંથી પસાર થતી જીવાને સ્પર્શક કહે છે",
                "વર્તુળના બહારના ભાગમાં રહેતી રેખાને સ્પર્શક કહે છે"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્તુળના સમતલમાં આવેલી અને વર્તુળને માત્ર એક જ બિંદુએ છેદતી (સ્પર્શતી) રેખાને વર્તુળનો સ્પર્શક કહે છે."
        }
    ]
}

// From MathsPrashna19Part1.kt
const mathsPrashna19QuestionsPart1: QuizQuestion[] = [
    {
        id: "m_q19_01",
        questionText: "1) પાસાને એક વખત ઉછાળતા 1 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{5}{6}", "\\frac{1}{2}", "\\frac{1}{3}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: પાસાને 1 વાર ઉછાળતા કુલ પરિણામો = 6 {1, 2, 3, 4, 5, 6}.\nસ્ટેપ 2: અંક 1 માટે સાનુકૂળ પરિણામ = 1 ⇒ P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_02",
        questionText: "2) પાસાને એક વખત ઉછાળતા 2 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{2}{6}", "\\frac{5}{6}", "\\frac{1}{2}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 6; અંક 2 નું સાનુકૂળ પરિણામ = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_03",
        questionText: "3) પાસાને એક વખત ઉછાળતા 3 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{6}", "\\frac{1}{3}", "\\frac{5}{6}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 6; અંક 3 નું સાનુકૂળ પરિણામ = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_04",
        questionText: "4) પાસાને એક વખત ઉછાળતા 4 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{2}{3}", "\\frac{1}{4}", "\\frac{1}{6}", "\\frac{5}{6}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 6; અંક 4 નું સાનુકૂળ પરિણામ = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_05",
        questionText: "5) પાસાને એક વખત ઉછાળતા 5 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{5}{6}", "\\frac{1}{5}", "0"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 6; અંક 5 નું સાનુકૂળ પરિણામ = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_06",
        questionText: "6) પાસાને એક વખત ઉછાળતા 6 નો અંક મળે તેની સંભાવના કેટલી? (March-2024)",
        options: ["1", "\\frac{5}{6}", "\\frac{1}{6}", "\\frac{1}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 6; અંક 6 નું સાનુકૂળ પરિણામ = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{6}."
    },
    {
        id: "m_q19_07",
        questionText: "7) પાસાને એક વખત ઉછાળતા 7 નો અંક મળે તેની સંભાવના કેટલી?",
        options: ["0", "1", "\\frac{1}{6}", "\\frac{1}{7}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: પાસા પર માત્ર 1 થી 6 અંકો જ હોય છે, 7 આવવો અશક્ય ઘટના છે.\nસ્ટેપ 2: P(E) = \\frac{0}{6} = 0."
    },
    {
        id: "m_q19_08",
        questionText: "8) પાસાને એક વખત ઉછાળતા 1 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{5}{6}", "\\frac{1}{2}", "\\frac{2}{3}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 1 ન મળે તેવા પરિણામો = {2, 3, 4, 5, 6} = 5.\nસ્ટેપ 2: સંભાવના = \\frac{5}{6} (અથવા 1 - \\frac{1}{6} = \\frac{5}{6})."
    },
    {
        id: "m_q19_09",
        questionText: "9) પાસાને એક વખત ઉછાળતા 2 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{2}{3}", "\\frac{5}{6}", "\\frac{1}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: 2 ન મળે તેવા પરિણામો = {1, 3, 4, 5, 6} = 5.\nસ્ટેપ 2: P(E) = \\frac{5}{6}."
    },
    {
        id: "m_q19_10",
        questionText: "10) પાસાને એક વખત ઉછાળતા 3 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{5}{6}", "\\frac{1}{6}", "\\frac{1}{2}", "\\frac{1}{3}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 3 ન મળે તેવા પરિણામો = {1, 2, 4, 5, 6} = 5.\nસ્ટેપ 2: P(E) = \\frac{5}{6}."
    },
    {
        id: "m_q19_11",
        questionText: "11) પાસાને એક વખત ઉછાળતા 4 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{5}{6}", "\\frac{2}{3}", "\\frac{1}{2}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 4 ન મળે તેવા પરિણામો = {1, 2, 3, 5, 6} = 5.\nસ્ટેપ 2: P(E) = \\frac{5}{6}."
    },
    {
        id: "m_q19_12",
        questionText: "12) પાસાને એક વખત ઉછાળતા 5 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{6}", "\\frac{1}{3}", "\\frac{5}{6}", "\\frac{1}{2}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: 5 ન મળે તેવા પરિણામો = {1, 2, 3, 4, 6} = 5.\nસ્ટેપ 2: P(E) = \\frac{5}{6}."
    },
    {
        id: "m_q19_13",
        questionText: "13) પાસાને એક વખત ઉછાળતા 6 નો અંક ન મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{5}{6}", "\\frac{1}{6}", "\\frac{1}{2}", "0"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 6 ન મળે તેવા પરિણામો = {1, 2, 3, 4, 5} = 5.\nસ્ટેપ 2: P(E) = \\frac{5}{6}."
    },
    {
        id: "m_q19_14",
        questionText: "14) પાસાને એક વખત ઉછાળતા યુગ્મ સંખ્યા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{3}", "\\frac{1}{2}", "\\frac{2}{3}", "\\frac{1}{6}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: પાસા પર યુગ્મ સંખ્યાઓ {2, 4, 6} = 3.\nસ્ટેપ 2: સંભાવના = \\frac{3}{6} = \\frac{1}{2}."
    },
    {
        id: "m_q19_15",
        questionText: "15) પાસાને એક વખત ઉછાળતા અયુગ્મ સંખ્યા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{3}", "\\frac{1}{6}", "\\frac{2}{3}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: પાસા પર અયુગ્મ સંખ્યાઓ {1, 3, 5} = 3.\nસ્ટેપ 2: સંભાવના = \\frac{3}{6} = \\frac{1}{2}."
    },
    {
        id: "m_q19_16",
        questionText: "16) પાસાને એક વખત ઉછાળતા વિભાજ્ય સંખ્યા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{3}", "\\frac{2}{3}", "\\frac{1}{6}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 1 થી 6 માં વિભાજ્ય સંખ્યાઓ માત્ર {4, 6} = 2 છે (1 વિભાજ્ય કે અવિભાજ્ય નથી).\nસ્ટેપ 2: સંભાવના = \\frac{2}{6} = \\frac{1}{3}."
    },
    {
        id: "m_q19_17",
        questionText: "17) પાસાને એક વખત ઉછાળતા અવિભાજ્ય સંખ્યા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{3}", "\\frac{1}{2}", "\\frac{2}{3}", "\\frac{1}{6}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 1 થી 6 માં અવિભાજ્ય સંખ્યાઓ {2, 3, 5} = 3.\nસ્ટેપ 2: સંભાવના = \\frac{3}{6} = \\frac{1}{2}."
    },
    {
        id: "m_q19_18",
        questionText: "18) એક સિક્કાને એક વખત ઉછાળતા તેના પર છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{4}", "1", "0"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {H, T} = 2; છાપ (H) = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{2}."
    },
    {
        id: "m_q19_19",
        questionText: "19) એક સિક્કાને એક વખત ઉછાળતા તેના પર કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["1", "\\frac{1}{4}", "\\frac{1}{2}", "\\frac{1}{3}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {H, T} = 2; કાંટો (T) = 1.\nસ્ટેપ 2: P(E) = \\frac{1}{2}."
    },
    {
        id: "m_q19_20",
        questionText: "20) એક સિક્કાને એક વખત ઉછાળતા તેના પર કુલ કેટલા શક્ય પરિણામ મળે?",
        options: ["1", "2", "4", "6"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: એક સિક્કાને 1 વાર ઉછાળતા છાપ (H) અથવા કાંટો (T) એમ કુલ 2 શક્ય પરિણામો મળે."
    },
    {
        id: "m_q19_21",
        questionText: "21) એક સિક્કાને બે વખત ઉછાળતા તેના પર એક છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{4}", "\\frac{1}{2}", "\\frac{3}{4}", "\\frac{1}{8}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: બરાબર એક છાપ: {HT, TH} = 2.\nસ્ટેપ 3: સંભાવના = \\frac{2}{4} = \\frac{1}{2}."
    },
    {
        id: "m_q19_22",
        questionText: "22) એક સિક્કાને બે વખત ઉછાળતા તેના પર એક કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{3}{4}", "\\frac{1}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: બરાબર એક કાંટો: {HT, TH} = 2.\nસ્ટેપ 3: સંભાવના = \\frac{2}{4} = \\frac{1}{2}."
    },
    {
        id: "m_q19_23",
        questionText: "23) એક સિક્કાને બે વખત ઉછાળતા તેના પર બે છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{3}{4}", "\\frac{1}{8}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: બે છાપ: {HH} = 1.\nસ્ટેપ 3: સંભાવના = \\frac{1}{4}."
    },
    {
        id: "m_q19_24",
        questionText: "24) એક સિક્કાને બે વખત ઉછાળતા તેના પર એક કાંટો મળે તેની સંભાવના કેટલી? (પુનરાવર્તિત ક્રમ 24)",
        options: ["\\frac{1}{4}", "\\frac{1}{2}", "\\frac{3}{4}", "1"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: એક કાંટો ધરાવતા પરિણામો {HT, TH} = 2.\nસ્ટેપ 3: સંભાવના = \\frac{2}{4} = \\frac{1}{2}."
    }
]

// From MathsPrashna19Part2.kt
const mathsPrashna19QuestionsPart2: QuizQuestion[] = [
    {
        id: "m_q19_25",
        questionText: "25) એક સિક્કાને બે વખત ઉછાળતા તેના પર બે કાંટા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{4}", "\\frac{1}{2}", "\\frac{3}{4}", "\\frac{1}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: બે કાંટા: {TT} = 1.\nસ્ટેપ 3: સંભાવના = \\frac{1}{4}."
    },
    {
        id: "m_q19_26",
        questionText: "26) એક સિક્કાને બે વખત ઉછાળતા તેના પર એક અથવા એક કરતાં વધુ છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{4}", "\\frac{1}{2}", "\\frac{3}{4}", "1"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: ઓછામાં ઓછી 1 છાપ: {HH, HT, TH} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{4}."
    },
    {
        id: "m_q19_27",
        questionText: "27) એક સિક્કાને બે વખત ઉછાળતા તેના પર એક અથવા એક કરતાં વધુ કાંટા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{3}{4}", "\\frac{3}{8}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = {HH, HT, TH, TT} = 4.\nસ્ટેપ 2: ઓછામાં ઓછો 1 કાંટો: {HT, TH, TT} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{4}."
    },
    {
        id: "m_q19_28",
        questionText: "28) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર એક છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{8}", "\\frac{3}{8}", "\\frac{1}{2}", "\\frac{7}{8}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 3 વખત ઉછાળતા કુલ પરિણામો = 8.\nસ્ટેપ 2: બરાબર 1 છાપ: {HTT, THT, TTH} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{8}."
    },
    {
        id: "m_q19_29",
        questionText: "29) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર એક કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{8}", "\\frac{1}{2}", "\\frac{5}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8.\nસ્ટેપ 2: બરાબર 1 કાંટો: {HHT, HTH, THH} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{8}."
    },
    {
        id: "m_q19_30",
        questionText: "30) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{8}", "\\frac{1}{4}", "\\frac{3}{8}", "\\frac{1}{2}"],
        correctIndex: 2,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8.\nસ્ટેપ 2: બરાબર 2 છાપ: {HHT, HTH, THH} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{8}."
    },
    {
        id: "m_q19_31",
        questionText: "31) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે કાંટા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{8}", "\\frac{3}{4}", "\\frac{1}{2}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8.\nસ્ટેપ 2: બરાબર 2 કાંટા: {HTT, THT, TTH} = 3.\nસ્ટેપ 3: સંભાવના = \\frac{3}{8}."
    },
    {
        id: "m_q19_32",
        questionText: "32) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર ત્રણ છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{8}", "\\frac{3}{8}", "\\frac{1}{4}", "\\frac{7}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8.\nસ્ટેપ 2: ત્રણેય છાપ: {HHH} = 1.\nસ્ટેપ 3: સંભાવના = \\frac{1}{8}."
    },
    {
        id: "m_q19_33",
        questionText: "33) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર ત્રણ કાંટા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{8}", "\\frac{1}{2}", "\\frac{1}{4}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8.\nસ્ટેપ 2: ત્રણેય કાંટા: {TTT} = 1.\nસ્ટેપ 3: સંભાવના = \\frac{1}{8}."
    },
    {
        id: "m_q19_34",
        questionText: "34) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર એક અથવા એક કરતાં વધુ છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{8}", "\\frac{3}{8}", "\\frac{1}{2}", "\\frac{7}{8}"],
        correctIndex: 3,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8; ફક્ત {TTT} માં એકપણ છાપ નથી.\nસ્ટેપ 2: ઓછામાં ઓછી 1 છાપ વાળા પરિણામો = 8 - 1 = 7.\nસ્ટેપ 3: સંભાવના = \\frac{7}{8}."
    },
    {
        id: "m_q19_35",
        questionText: "35) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર એક અથવા એક કરતાં વધુ કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{7}{8}", "\\frac{5}{8}", "\\frac{3}{8}", "\\frac{1}{2}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: કુલ પરિણામો = 8; ફક્ત {HHH} માં એકપણ કાંટો નથી.\nસ્ટેપ 2: ઓછામાં ઓછો 1 કાંટો વાળા પરિણામો = 8 - 1 = 7.\nસ્ટેપ 3: સંભાવના = \\frac{7}{8}."
    },
    {
        id: "m_q19_36",
        questionText: "36) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે અથવા બે કરતાં વધુ છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{2}", "\\frac{5}{8}", "\\frac{3}{4}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 2 અથવા 3 છાપ ધરાવતા પરિણામો: {HHT, HTH, THH, HHH} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_37",
        questionText: "37) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે અથવા બે કરતાં વધુ કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{3}{8}", "\\frac{3}{4}", "\\frac{7}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 2 અથવા 3 કાંટા ધરાવતા પરિણામો: {HTT, THT, TTH, TTT} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_38",
        questionText: "38) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે કરતાં ઓછી છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{2}", "\\frac{3}{4}", "\\frac{1}{8}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 2 કરતાં ઓછી છાપ એટલે 0 અથવા 1 છાપ: {TTT, HTT, THT, TTH} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_39",
        questionText: "39) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે કરતાં ઓછો કાંટો મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{3}{8}", "\\frac{7}{8}", "\\frac{1}{4}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 2 કરતાં ઓછા કાંટા એટલે 0 અથવા 1 કાંટો: {HHH, HHT, HTH, THH} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_40",
        questionText: "40) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે અથવા બે કરતાં ઓછી છાપ મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{4}", "\\frac{7}{8}", "\\frac{1}{2}", "\\frac{5}{8}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: 2 અથવા 2 કરતાં ઓછી (એટલે 0, 1 કે 2) છાપ: {TTT, HTT, THT, TTH, HHT, HTH, THH} = 7 પરિણામો (ફક્ત HHH નહીં).\nસ્ટેપ 2: સાચી સંભાવના = \\frac{7}{8}."
    },
    {
        id: "m_q19_41",
        questionText: "41) એક સિક્કાને ત્રણ વખત ઉછાળતા તેના પર બે કરતાં ઓછા કાંટા મળે તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{3}{4}", "\\frac{7}{8}", "\\frac{3}{8}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 2 કરતાં ઓછા કાંટા એટલે 0 અથવા 1 કાંટો: {HHH, HHT, HTH, THH} = 4.\nસ્ટેપ 2: સાચી સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_42",
        questionText: "42) એક સિક્કાને ત્રણ વખત ઉછાળતા કાંટા કરતાં છાપની સંખ્યા વધુ હોય તેની સંભાવના કેટલી?",
        options: ["\\frac{3}{8}", "\\frac{1}{2}", "\\frac{5}{8}", "\\frac{1}{4}"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: કાંટા કરતાં છાપ વધુ (2 કે 3 છાપ): {HHT, HTH, THH, HHH} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_43",
        questionText: "43) એક સિક્કાને ત્રણ વખત ઉછાળતા છાપ કરતાં કાંટાની સંખ્યા વધુ હોય તેની સંભાવના કેટલી?",
        options: ["\\frac{1}{2}", "\\frac{3}{8}", "\\frac{1}{8}", "\\frac{3}{4}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: છાપ કરતાં કાંટા વધુ (2 કે 3 કાંટા): {HTT, THT, TTH, TTT} = 4.\nસ્ટેપ 2: સંભાવના = \\frac{4}{8} = \\frac{1}{2}."
    },
    {
        id: "m_q19_44",
        questionText: "44) જો P(A) = 0.37 હોય, તો P(\\bar{A}) નું મૂલ્ય શોધો. (June-2025)",
        options: ["0.63", "0.73", "0.37", "0.53"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: પૂરક ઘટનાનું સૂત્ર P(\\bar{A}) = 1 - P(A).\nસ્ટેપ 2: P(\\bar{A}) = 1 - 0.37 = 0.63."
    },
    {
        id: "m_q19_45",
        questionText: "45) જો P(A) = 0.65 હોય, તો P(\\bar{A}) નું મૂલ્ય શોધો. (March-2025)",
        options: ["0.25", "0.35", "0.45", "0.65"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: P(\\bar{A}) = 1 - P(A).\nસ્ટેપ 2: P(\\bar{A}) = 1 - 0.65 = 0.35."
    },
    {
        id: "m_q19_46",
        questionText: "46) જો P(A) = 0.28 હોય, તો P(\\bar{A}) નું મૂલ્ય શોધો. (June-2026)",
        options: ["0.62", "0.72", "0.82", "0.28"],
        correctIndex: 1,
        explanation: "સ્ટેપ 1: P(\\bar{A}) = 1 - P(A).\nસ્ટેપ 2: P(\\bar{A}) = 1 - 0.28 = 0.72."
    },
    {
        id: "m_q19_47",
        questionText: "47) અનિકેતને 25 ગુણની એકમ કસોટીમાંથી 20 ગુણ મળવાની સંભાવના શોધો. (March-2026)",
        options: ["\\frac{1}{26}", "\\frac{1}{25}", "\\frac{4}{5}", "\\frac{20}{26}"],
        correctIndex: 0,
        explanation: "સ્ટેપ 1: 25 ગુણની કસોટીમાં 0 થી 25 સુધીના કુલ 26 શક્ય ગુણ મળે.\nસ્ટેપ 2: તેમાંથી 20 ગુણ મળવાનું સાનુકૂળ પરિણામ 1 છે.\nસ્ટેપ 3: તેથી સાચી સંભાવના = \\frac{1}{26}."
    }
]

const mathsPrashna19Chapter: QuizChapter = {
    id: "maths_q19",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 19",
    title: "સંભાવના (એક વાક્યમાં જવાબ)",
    subtitle: "પ્રકરણ 14 • 47 એક વાક્યમાં જવાબ",
    questionTypeLabel: "એક વાક્યમાં જવાબ",
    questions: [...mathsPrashna19QuestionsPart1, ...mathsPrashna19QuestionsPart2]
}

// From MathsPrashna20To24.kt
const mathsPrashna20Chapter: QuizChapter = {
    id: "maths_q20",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 20",
    title: "આંકડાશાસ્ત્ર (એક વાક્યમાં જવાબ)",
    subtitle: "પ્રકરણ 13 • 16 એક વાક્યમાં જવાબ",
    questionTypeLabel: "એક વાક્યમાં જવાબ",
    questions: [
        {
            id: "m_q20_01",
            questionText: "1) ધારેલા મધ્યકની રીતનું સૂત્ર જણાવો.",
            options: [
                "\\bar{x} = a + \\frac{Σf_i d_i}{Σf_i}",
                "\\bar{x} = \\frac{Σf_i x_i}{Σf_i}",
                "\\bar{x} = a + \\frac{Σf_i u_i}{Σf_i} × h",
                "\\bar{x} = a - \\frac{Σf_i d_i}{Σf_i}"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ધારેલા મધ્યકની રીતમાં d_i = x_i - a લેવામાં આવે છે.\nસ્ટેપ 2: તેથી મધ્યકનું સૂત્ર: \\bar{x} = a + \\frac{Σf_i d_i}{Σf_i}."
        },
        {
            id: "m_q20_02",
            questionText: "2) મધ્યક શોધવાની સીધી (પ્રત્યક્ષ) રીતનું સૂત્ર જણાવો.",
            options: [
                "\\bar{x} = a + \\frac{Σf_i d_i}{Σf_i}",
                "\\bar{x} = \\frac{Σf_i x_i}{Σf_i}",
                "\\bar{x} = \\frac{Σx_i}{n}",
                "\\bar{x} = a + \\frac{Σf_i u_i}{Σf_i} × h"
            ],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્ગીકૃત માહિતી માટે સીધી રીતનું સૂત્ર: \\bar{x} = \\frac{Σf_i x_i}{Σf_i}."
        },
        {
            id: "m_q20_03",
            questionText: "3) પદ વિચલનની રીતનું સૂત્ર જણાવો.",
            options: [
                "\\bar{x} = \\frac{Σf_i x_i}{Σf_i}",
                "\\bar{x} = a + \\frac{Σf_i d_i}{Σf_i}",
                "\\bar{x} = a + \\frac{Σf_i u_i}{Σf_i} × h",
                "\\bar{x} = a + \\frac{Σf_i u_i}{h}"
            ],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: પદ વિચલન રીતમાં u_i = \\frac{x_i - a}{h} લઈને:\nસ્ટેપ 2: \\bar{x} = a + \\frac{Σf_i u_i}{Σf_i} × h."
        },
        {
            id: "m_q20_04",
            questionText: "4) બહુલક શોધવાનું સૂત્ર જણાવો.",
            options: [
                "Z = l + (\\frac{f_1 - f_0}{2f_1 - f_0 - f_2}) × h",
                "Z = l + (\\frac{f_0 - f_1}{2f_1 - f_0 - f_2}) × h",
                "Z = l + (\\frac{f_1 - f_2}{2f_1 + f_0 + f_2}) × h",
                "Z = l + (\\frac{\\frac{n}{2} - cf}{f}) × h"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્ગીકૃત માહિતીના બહુલકનું સૂત્ર:\nસ્ટેપ 2: Z = l + (\\frac{f_1 - f_0}{2f_1 - f_0 - f_2}) × h."
        },
        {
            id: "m_q20_05",
            questionText: "5) મધ્યસ્થ શોધવાનું સૂત્ર જણાવો.",
            options: [
                "M = l + (\\frac{\\frac{n}{2} - cf}{f}) × h",
                "M = l + (\\frac{\\frac{n}{2} + cf}{f}) × h",
                "M = l + (\\frac{f - cf}{n}) × h",
                "M = l - (\\frac{\\frac{n}{2} - cf}{f}) × h"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: વર્ગીકૃત માહિતીના મધ્યસ્થનું સૂત્ર:\nસ્ટેપ 2: M = l + (\\frac{\\frac{n}{2} - cf}{f}) × h."
        },
        {
            id: "m_q20_06",
            questionText: "6) મધ્યવર્તી સ્થિતિમાનનાં ત્રણ માપો વચ્ચે પ્રયોગમૂલક સંબંધ દર્શાવતું સૂત્ર જણાવો.",
            options: [
                "Z = 3M - 2\\bar{x}",
                "Z = 2M - 3\\bar{x}",
                "3Z = M - 2\\bar{x}",
                "M = 3Z - 2\\bar{x}"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: મધ્યક (\\bar{x}), મધ્યસ્થ (M) અને બહુલક (Z) વચ્ચેનો સંબંધ:\nસ્ટેપ 2: 3M = Z + 2\\bar{x} ⇒ Z = 3M - 2\\bar{x}."
        },
        {
            id: "m_q20_07",
            questionText: "7) પ્રથમ 11 પ્રાકૃતિક સંખ્યાનો મધ્યક શોધો.",
            options: ["5.5", "6", "6.5", "11"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ n પ્રાકૃતિક સંખ્યાઓનો મધ્યક = \\frac{n + 1}{2}.\nસ્ટેપ 2: n = 11 માટે \\frac{11 + 1}{2} = \\frac{12}{2} = 6."
        },
        {
            id: "m_q20_08",
            questionText: "8) વર્ગ 50 - 60 ની મધ્યકિંમત જણાવો.",
            options: ["10", "50", "55", "60"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: મધ્યકિંમત = \\frac{અધ:સીમા + ઊર્ધ્વસીમા}{2}.\nસ્ટેપ 2: \\frac{50 + 60}{2} = \\frac{110}{2} = 55."
        },
        {
            id: "m_q20_09",
            questionText: "9) વર્ગ 50 - 65 ની વર્ગલંબાઈ જણાવો.",
            options: ["10", "15", "57.5", "65"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્ગલંબાઈ h = ઊર્ધ્વસીમા - અધ:સીમા.\nસ્ટેપ 2: 65 - 50 = 15."
        },
        {
            id: "m_q20_10",
            questionText: "10) 2, 3, 5, 2, 5, 3, 1, 3, 4 નો બહુલક જણાવો.",
            options: ["2", "3", "5", "4"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અહીં 3 ત્રણ વખત, 2 બે વખત અને 5 બે વખત આવે છે.\nસ્ટેપ 2: સૌથી વધુ વખત 3 આવતો હોવાથી બહુલક = 3."
        },
        {
            id: "m_q20_11",
            questionText: "11) પ્રથમ 10 પ્રાકૃતિક સંખ્યાનો મધ્યક શોધો.",
            options: ["5", "5.5", "6", "10"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: પ્રથમ 10 પ્રાકૃતિક સંખ્યાઓનો મધ્યક = \\frac{10 + 1}{2} = \\frac{11}{2} = 5.5."
        },
        {
            id: "m_q20_12",
            questionText: "12) આપેલ માહિતીનો મધ્યસ્થ શોધો: 3, 5, 1, 4, 5 (March-2026)",
            options: ["3", "4", "5", "1"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ચડતો ક્રમ: 1, 3, 4, 5, 5.\nસ્ટેપ 2: કુલ 5 અવલોકનોમાં વચ્ચેનું (ત્રીજું) અવલોકન મધ્યસ્થ = 4."
        },
        {
            id: "m_q20_13",
            questionText: "13) વર્ગ 10 - 25 ની મધ્યકિંમત શોધો. (June-2026)",
            options: ["15", "17.5", "18.5", "35"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યકિંમત = \\frac{10 + 25}{2} = \\frac{35}{2} = 17.5."
        },
        {
            id: "m_q20_14",
            questionText: "14) પ્રથમ 11 પ્રાકૃતિક સંખ્યાઓનો મધ્યક શોધો. (March-2024)",
            options: ["5.5", "6", "6.5", "7"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મધ્યક = \\frac{n + 1}{2} = \\frac{11 + 1}{2} = \\frac{12}{2} = 6."
        },
        {
            id: "m_q20_15",
            questionText: "15) કોઈ એક માહિતી માટે Σf_i x_i = 545 તથા Σf_i = 100 હોય, તો મધ્યક શોધો. (June-2025)",
            options: ["54.5", "5.45", "0.545", "545"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\bar{x} = \\frac{Σf_i x_i}{Σf_i}.\nસ્ટેપ 2: \\bar{x} = \\frac{545}{100} = 5.45."
        },
        {
            id: "m_q20_16",
            questionText: "16) આપેલ આવૃત્તિ વિતરણમાંથી બહુલક વર્ગ શોધો: (March-2025)",
            dataTable: {
                headers: ["વર્ગ", "1 - 3", "3 - 5", "5 - 7", "7 - 9", "9 - 11"],
                rows: [
                    ["આવૃત્તિ", "7", "8", "2", "2", "1"]
                ]
            },
            options: ["1 - 3", "3 - 5", "5 - 7", "7 - 9"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: મહત્તમ આવૃત્તિ 8 છે.\nસ્ટેપ 2: મહત્તમ આવૃત્તિ ધરાવતો વર્ગ 3 - 5 એ બહુલક વર્ગ છે."
        }
    ]
}

const mathsPrashna21_22Chapter: QuizChapter = {
    id: "maths_q21_22",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 21/22",
    title: "વર્તુળ સંબંધિત ક્ષેત્રફળ (જોડકા)",
    subtitle: "પ્રકરણ 11 • 11 જોડકા પ્રશ્નો",
    questionTypeLabel: "જોડકા",
    questions: [
        {
            id: "m_q21_01",
            questionText: "1) વર્તુળનો પરિઘ = ________ (March-2024, 2025)",
            options: ["2πr અથવા πd", "πr^2", "πr", "4πr^2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા અને d = 2r વ્યાસ ધરાવતા વર્તુળનો પરિઘ = 2πr અથવા πd."
        },
        {
            id: "m_q21_02",
            questionText: "2) વર્તુળનું ક્ષેત્રફળ = ________",
            options: ["2πr", "πr^2", "\\frac{πr^2}{2}", "\\frac{πr^2}{4}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા ધરાવતા વર્તુળનું ક્ષેત્રફળ = πr^2."
        },
        {
            id: "m_q21_03",
            questionText: "3) લઘુચાપની લંબાઈ = ________ (March-2024, June-2026)",
            options: ["\\frac{πrθ}{180}", "\\frac{πr^2θ}{360}", "\\frac{πrθ}{360}", "2πr - \\frac{πrθ}{180}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: θ ખૂણાના લઘુચાપની લંબાઈ = \\frac{θ}{360} × 2πr = \\frac{πrθ}{180}."
        },
        {
            id: "m_q21_04",
            questionText: "4) લઘુવૃત્તાંશનું ક્ષેત્રફળ = ________ (March-2025, June-2026)",
            options: ["\\frac{πrθ}{180}", "\\frac{πr^2θ}{360}", "\\frac{πr^2θ}{180}", "πr^2 - \\frac{πr^2θ}{360}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: θ માપનો ખૂણો બનાવતા લઘુવૃત્તાંશનું ક્ષેત્રફળ = \\frac{θ}{360} × πr^2 = \\frac{πr^2θ}{360}."
        },
        {
            id: "m_q21_05",
            questionText: "5) ગુરુચાપની લંબાઈ = ________",
            options: [
                "2πr - (\\frac{θ}{360} × 2πr)",
                "πr^2 - (\\frac{θ}{360} × πr^2)",
                "\\frac{θ}{360} × 2πr",
                "πr + 2r"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ગુરુચાપની લંબાઈ = વર્તુળનો પરિઘ - લઘુચાપની લંબાઈ = 2πr - (\\frac{θ}{360} × 2πr)."
        },
        {
            id: "m_q21_06",
            questionText: "6) ગુરુવૃત્તાંશનું ક્ષેત્રફળ = ________",
            options: [
                "πr^2 - \\frac{πr^2θ}{360}",
                "2πr - \\frac{πrθ}{180}",
                "\\frac{πr^2θ}{360}",
                "\\frac{πr^2}{4}"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ગુરુવૃત્તાંશનું ક્ષેત્રફળ = વર્તુળનું ક્ષેત્રફળ - લઘુવૃત્તાંશનું ક્ષેત્રફળ = πr^2 - \\frac{πr^2θ}{360}."
        },
        {
            id: "m_q21_07",
            questionText: "7) ત્રિકોણનું ક્ષેત્રફળ = ________",
            options: [
                "\\frac{1}{2} × પાયો × વેધ",
                "પાયો × વેધ",
                "\\frac{1}{3} × પાયો × વેધ",
                "2 × પાયો × વેધ"
            ],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ત્રિકોણનું ક્ષેત્રફળ = \\frac{1}{2} × પાયો × વેધ."
        },
        {
            id: "m_q21_08",
            questionText: "8) અર્ધવર્તુળ ચાપની લંબાઈ = ________ (June-2025)",
            options: ["2πr", "πr", "\\frac{πr}{2}", "\\frac{πr^2}{2}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળના અડધા ભાગ (અર્ધવર્તુળ) ના ચાપની લંબાઈ = \\frac{2πr}{2} = πr."
        },
        {
            id: "m_q21_09",
            questionText: "9) વર્તુળના ચતુર્થાંશનું ક્ષેત્રફળ = ________ (June-2025)",
            options: ["\\frac{πr^2}{2}", "\\frac{πr^2}{4}", "\\frac{πr}{2}", "πr^2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળના ચોથા ભાગ (θ = 90°) નું ક્ષેત્રફળ = \\frac{90}{360} × πr^2 = \\frac{πr^2}{4}."
        },
        {
            id: "m_q21_10",
            questionText: "10) \\frac{વર્તુળનો પરિઘ}{વર્તુળનો વ્યાસ} = ________ (March-2026)",
            options: ["2π", "π", "\\frac{π}{2}", "r"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: વર્તુળનો પરિઘ = πd અને વ્યાસ = d.\nસ્ટેપ 2: ગુણોત્તર = \\frac{πd}{d} = π."
        },
        {
            id: "m_q21_11",
            questionText: "11) \\frac{લઘુવૃત્તાંશનું ક્ષેત્રફળ}{વર્તુળનું ક્ષેત્રફળ} = ________ (March-2026)",
            options: ["\\frac{θ}{180}", "\\frac{θ}{360}", "\\frac{360}{θ}", "πθ"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: \\frac{લઘુવૃત્તાંશનું ક્ષેત્રફળ}{વર્તુળનું ક્ષેત્રફળ} = \\frac{\\frac{θ}{360} × πr^2}{πr^2} = \\frac{θ}{360}."
        }
    ]
}

const mathsPrashna23_24Chapter: QuizChapter = {
    id: "maths_q23_24",
    subjectId: "maths",
    chapterNumber: "પ્રશ્ન 23/24",
    title: "પૃષ્ઠફળ અને ઘનફળ (જોડકા)",
    subtitle: "પ્રકરણ 12 • 24 જોડકા પ્રશ્નો",
    questionTypeLabel: "જોડકા",
    questions: [
        {
            id: "m_q23_01",
            questionText: "1) ખુલ્લા સમઘનનું પૃષ્ઠફળ = ________",
            options: ["4a^2", "5a^2", "6a^2", "a^3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: ઉપરથી ખુલ્લા સમઘનને 5 ચોરસ સપાટીઓ હોય છે, દરેકનું ક્ષેત્રફળ a^2 ⇒ કુલ પૃષ્ઠફળ = 5a^2."
        },
        {
            id: "m_q23_02",
            questionText: "2) બંધ સમઘનનું કુલ પૃષ્ઠફળ = ________",
            options: ["4a^2", "5a^2", "6a^2", "a^3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: બંધ સમઘનને 6 ચોરસ સપાટીઓ હોય છે ⇒ કુલ પૃષ્ઠફળ = 6a^2."
        },
        {
            id: "m_q23_03",
            questionText: "3) સમઘનનું પાશ્વ પૃષ્ઠફળ = ________",
            options: ["4a^2", "5a^2", "6a^2", "2a^2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સમઘનની 4 બાજુની દીવાલોનું ક્ષેત્રફળ = 4a^2."
        },
        {
            id: "m_q23_04",
            questionText: "4) લંબઘનનું પૃષ્ઠફળ = ________",
            options: ["2(lb + bh + hl)", "2h(l + b)", "lbh", "lb + bh + hl"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: લંબઘનની 6 સપાટીઓનું કુલ પૃષ્ઠફળ = 2(lb + bh + hl)."
        },
        {
            id: "m_q23_05",
            questionText: "5) લંબઘનનું પાશ્વપૃષ્ઠનું પૃષ્ઠફળ = ________",
            options: ["2(lb + bh + hl)", "2h(l + b)", "lbh", "2(l + b)"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: લંબઘનની ચાર દીવાલો (પાશ્વપૃષ્ઠ) નું ક્ષેત્રફળ = 2h(l + b)."
        },
        {
            id: "m_q23_06",
            questionText: "6) નળાકારના પાયાનું ક્ષેત્રફળ / અર્ધગોલકના વર્તુળાકાર આધારનું ક્ષેત્રફળ = ________ (March-2024)",
            options: ["2πr", "πr^2", "2πr^2", "2πrh"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: નળાકારનો પાયો અને અર્ધગોલકનો આધાર r ત્રિજ્યાનું વર્તુળ હોવાથી ક્ષેત્રફળ = πr^2."
        },
        {
            id: "m_q23_07",
            questionText: "7) નળાકારની વક્રસપાટીનું ક્ષેત્રફળ = ________ (March-2025)",
            options: ["2πrh", "2πr(h + r)", "πr^2h", "πrl"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા અને h ઊંચાઈના નળાકારની વક્રસપાટીનું ક્ષેત્રફળ = 2πrh."
        },
        {
            id: "m_q23_08",
            questionText: "8) નળાકારનું કુલ પૃષ્ઠફળ = ________ (June-2025)",
            options: ["2πrh", "2πr(h + r)", "πr(r + l)", "πr^2h"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: કુલ પૃષ્ઠફળ = વક્રસપાટી + બંને વર્તુળાકાર પાયા = 2πrh + 2πr^2 = 2πr(h + r)."
        },
        {
            id: "m_q23_09",
            questionText: "9) પોલા નળાકારના દરેક છેડાનું ક્ષેત્રફળ = ________",
            options: ["π(R^2 - r^2)", "2πh(R + r)", "π(R + r)^2", "πR^2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: બાહ્ય ત્રિજ્યા R અને આંતરિક ત્રિજ્યા r ધરાવતા પોલા નળાકારના વલયાકાર છેડાનું ક્ષેત્રફળ = π(R^2 - r^2)."
        },
        {
            id: "m_q23_10",
            questionText: "10) પોલા નળાકારનું કુલ ક્ષેત્રફળ = ________",
            options: ["2πh(R + r)", "2πrh", "π(R^2 - r^2)", "4πr^2"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: અહીં કોષ્ટક મુજબ પોલા નળાકારની બંને વક્રસપાટી (બાહ્ય + આંતરિક) નું કુલ ક્ષેત્રફળ = 2πRh + 2πrh = 2πh(R + r)."
        },
        {
            id: "m_q23_11",
            questionText: "11) શંકુની વક્રસપાટીનું ક્ષેત્રફળ = ________ (March-2026)",
            options: ["πrl", "πr(r + l)", "\\frac{1}{3}πr^2h", "2πrh"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા અને l તિર્યક ઊંચાઈ ધરાવતા શંકુની વક્રસપાટીનું ક્ષેત્રફળ = πrl."
        },
        {
            id: "m_q23_12",
            questionText: "12) શંકુનું કુલ પૃષ્ઠફળ = ________",
            options: ["πrl", "πr(r + l)", "2πr(h + r)", "\\frac{1}{3}πr^2h"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શંકુનું કુલ પૃષ્ઠફળ = વક્રસપાટી + પાયો = πrl + πr^2 = πr(r + l)."
        },
        {
            id: "m_q23_13",
            questionText: "13) શંકુની તિર્યક ઊંચાઈ l = ________",
            options: ["\\sqrt{r^2 + h^2}", "\\sqrt{r^2 - h^2}", "r^2 + h^2", "r + h"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: પાયથાગોરસ પ્રમેય મુજબ શંકુની તિર્યક ઊંચાઈ l = \\sqrt{r^2 + h^2}."
        },
        {
            id: "m_q23_14",
            questionText: "14) ગોલકનું ક્ષેત્રફળ / પોલા ગોળાની બાહ્ય કે અંદરની સપાટીનું ક્ષેત્રફળ = ________",
            options: ["2πr^2", "3πr^2", "4πr^2", "\\frac{4}{3}πr^3"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા ધરાવતા ગોલકની વક્રસપાટીનું ક્ષેત્રફળ = 4πr^2."
        },
        {
            id: "m_q23_15",
            questionText: "15) અર્ધગોલકનું વક્ર પૃષ્ઠફળ = ________",
            options: ["2πr^2", "3πr^2", "4πr^2", "\\frac{2}{3}πr^3"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: ગોલકના અડધા ભાગ એટલે કે અર્ધગોલકનું વક્ર પૃષ્ઠફળ = \\frac{4πr^2}{2} = 2πr^2."
        },
        {
            id: "m_q23_16",
            questionText: "16) અર્ધગોલકનું કુલ પૃષ્ઠફળ = ________",
            options: ["2πr^2", "3πr^2", "4πr^2", "πr^2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અર્ધગોલકનું કુલ પૃષ્ઠફળ = વક્રસપાટી + વર્તુળાકાર આધાર = 2πr^2 + πr^2 = 3πr^2."
        },
        {
            id: "m_q23_17",
            questionText: "17) સમઘનનું ઘનફળ = ________",
            options: ["6a^2", "4a^2", "a^3", "3a"],
            correctIndex: 2,
            explanation: "સ્ટેપ 1: a લંબાઈની બાજુ ધરાવતા સમઘનનું ઘનફળ = a × a × a = a^3."
        },
        {
            id: "m_q23_18",
            questionText: "18) લંબઘનનું ઘનફળ = ________",
            options: ["lbh", "2(lb + bh + hl)", "2h(l + b)", "l + b + h"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: લંબઘનનું ઘનફળ = લંબાઈ × પહોળાઈ × ઊંચાઈ = lbh."
        },
        {
            id: "m_q23_19",
            questionText: "19) નળાકારનું ઘનફળ (5 અથવા 10 રૂપિયાના સિક્કાનું ઘનફળ) = ________ (March-2024, March-2026)",
            options: ["πr^2h", "\\frac{1}{3}πr^2h", "2πrh", "2πr^2h"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સિક્કો નળાકાર આકારનો હોવાથી તેનું ઘનફળ = પાયાનું ક્ષેત્રફળ × ઊંચાઈ = πr^2h."
        },
        {
            id: "m_q23_20",
            questionText: "20) શંકુનું ઘનફળ = ________ (March-2025, June-2025)",
            options: ["πr^2h", "\\frac{1}{3}πr^2h", "\\frac{2}{3}πr^3", "\\frac{4}{3}πr^3"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શંકુનું ઘનફળ સમાન ત્રિજ્યા અને ઊંચાઈના નળાકારના ઘનફળના ત્રીજા ભાગનું હોય છે = \\frac{1}{3}πr^2h."
        },
        {
            id: "m_q23_21",
            questionText: "21) ગોલકનું ઘનફળ = ________",
            options: ["\\frac{2}{3}πr^3", "\\frac{4}{3}πr^3", "4πr^2", "\\frac{1}{3}πr^2h"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: r ત્રિજ્યા ધરાવતા ગોલકનું ઘનફળ = \\frac{4}{3}πr^3."
        },
        {
            id: "m_q23_22",
            questionText: "22) અર્ધગોલકનું ઘનફળ = ________",
            options: ["\\frac{4}{3}πr^3", "\\frac{2}{3}πr^3", "2πr^2", "3πr^2"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: અર્ધગોલકનું ઘનફળ = ગોલકના ઘનફળનું અડધું = \\frac{2}{3}πr^3."
        },
        {
            id: "m_q23_23",
            questionText: "23) જો 5 રૂપિયાના સિક્કા માટે r = h = 1 હોય, તો 5 રૂપિયાના સિક્કાનું ઘનફળ = ________ (June-2026)",
            options: ["π", "2π", "3π", "\\frac{π}{3}"],
            correctIndex: 0,
            explanation: "સ્ટેપ 1: સિક્કાનું ઘનફળ = πr^2h.\nસ્ટેપ 2: r = 1 અને h = 1 મૂકતાં π(1)^2(1) = π."
        },
        {
            id: "m_q23_24",
            questionText: "24) જો શંકુ માટે l = \\frac{2}{r} હોય, તો શંકુની વક્રસપાટીનું પૃષ્ઠફળ = ________ (June-2026)",
            options: ["π", "2π", "4π", "\\frac{π}{2}"],
            correctIndex: 1,
            explanation: "સ્ટેપ 1: શંકુની વક્રસપાટીનું પૃષ્ઠફળ = πrl.\nસ્ટેપ 2: l = \\frac{2}{r} મૂકતાં π × r × \\frac{2}{r} = 2π."
        }
    ]
}

export const mathsChapters: QuizChapter[] = [
  mathsPrashna01Chapter,
  mathsPrashna02Chapter,
  mathsPrashna03Chapter,
  mathsPrashna04Chapter,
  mathsPrashna05Chapter,
  mathsPrashna06Chapter,
  mathsPrashna07Chapter,
  mathsPrashna08Chapter,
  mathsPrashna09Chapter,
  mathsPrashna10Chapter,
  mathsPrashna11Chapter,
  mathsPrashna12Chapter,
  mathsPrashna13Chapter,
  mathsPrashna14Chapter,
  mathsPrashna15Chapter,
  mathsPrashna16Chapter,
  mathsPrashna17Chapter,
  mathsPrashna18Chapter,
  mathsPrashna19Chapter,
  mathsPrashna20Chapter,
  mathsPrashna21_22Chapter,
  mathsPrashna23_24Chapter,
];
