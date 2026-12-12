/* Noma – curriculum data for Zimbabwean primary schools (ECD A – Grade 7).
 *
 * Learning areas follow the Heritage-Based Curriculum Framework 2024–2030, which
 * rationalised the junior curriculum to six learning areas: Indigenous Language,
 * English Language, Mathematics, Science and Technology, Social Science, and
 * Physical Education and Arts.
 *
 * Topic and sub-topic content is drawn from the MoPSE / Curriculum Development and
 * Technical Services syllabuses and teacher's guides (scope and sequence charts):
 * Mathematics Junior, English Language Junior, Heritage-Social Studies Junior,
 * Family Religion and Moral Education Junior, Science and Technology Junior,
 * Agriculture Junior, ICT Junior, PE Sport and Mass Displays Junior, and the Infant
 * (ECD–Grade 2) Mathematics and Science, Family and Heritage, PE, and Visual and
 * Performing Arts syllabuses. Merged areas (e.g. Agriculture and ICT inside Science
 * and Technology; Heritage and FRME inside Social Science) follow the 2024 framework.
 * Teachers can replace any list with their own in "My Topic Bank".
 *
 * Format: subject -> level -> [ [topic, [sub-topics...]], ... ]  (in teaching order)
 * Levels: "ECD A", "ECD B", "1".."7", or bands "infant" (ECD–2), "junior" (3–5), "upper" (6–7).
 */
window.NOMA_DATA = (function () {
  const GRADES = ["ECD A", "ECD B", "1", "2", "3", "4", "5", "6", "7"];

  const LANGUAGES = ["ChiShona", "isiNdebele", "Tonga", "Venda (Tshivenda)", "Shangani (Xitsonga)", "Kalanga",
    "Nambya", "Sesotho", "Setswana", "Chichewa", "isiXhosa", "Chibarwe", "Koisan", "Zimbabwe Sign Language"];

  const SUBJECTS = ["Mathematics", "English Language", "Indigenous Language", "Science and Technology",
    "Social Science", "Physical Education and Arts"];

  const SUBJECT_INFO = {
    "Mathematics": { icon: "➗", periods: "6 x 30 min", aims: [
      "recall, recognise and use mathematical symbols, terms and definitions",
      "carry out calculations accurately, estimate and approximate to an appropriate degree of accuracy",
      "read, interpret and use tables, charts and graphs",
      "solve problems showing steps, and interpret and apply Mathematics in life situations",
      "explore mathematical ideas and come up with innovations and conclusions"] },
    "English Language": { icon: "🔤", periods: "9 x 30 min", aims: [
      "develop the four macro skills: listening/observing, speaking/signing, reading and writing/brailling",
      "appreciate English as a medium of instruction and of wider communication",
      "read fluently with understanding for information and enjoyment",
      "write a variety of functional and creative texts accurately",
      "develop problem solving, critical thinking, collaboration and communication skills"] },
    "Indigenous Language": { icon: "🗣️", periods: "8 x 30 min", aims: [
      "communicate confidently and correctly in the indigenous language",
      "appreciate heritage, patriotism and national identity through language and literature",
      "read and write a variety of texts in the indigenous language",
      "develop Unhu/Ubuntu/Vumunhu values found in oral and written literature"] },
    "Science and Technology": { icon: "🔬", periods: "9 x 30 min", aims: [
      "develop scientific skills of observing, investigating, recording and communicating",
      "apply scientific and technological knowledge to solve everyday problems",
      "use and manage natural resources, soil, water, plants and animals sustainably",
      "design and make simple technological devices using local materials",
      "use ICT tools safely and responsibly"] },
    "Social Science": { icon: "🏛️", periods: "10 x 30 min", aims: [
      "appreciate their identity, family history and local and national heritage",
      "develop patriotism, national identity and respect for national symbols and values",
      "understand their rights and responsibilities as children and citizens",
      "develop Unhu/Ubuntu/Vumunhu, moral values and religious tolerance",
      "acquire life skills for healthy living, work and enterprise"] },
    "Physical Education and Arts": { icon: "🎨", periods: "8 x 30 min", aims: [
      "develop physical fitness, motor skills and healthy lifestyles",
      "acquire game, athletic, aquatic and gymnastic skills safely",
      "participate in mass displays, music, dance, drama and visual arts",
      "appreciate and preserve Zimbabwean artistic and cultural heritage",
      "develop creativity, teamwork and enterprise through the arts"] }
  };

  const T = {};

  // ---------------- MATHEMATICS (strands: Number, Operations, Measures, Relationships) ----------------
  T["Mathematics"] = {
    "ECD A": [
      ["Mathematical play", ["Matching objects to colour", "Matching objects to size", "Sorting objects by colour and size"]],
      ["Manipulative and block play", ["Building with blocks", "Puzzles and pegs", "Making shapes with clay"]],
      ["Science, mathematics and discovery play", ["Sand and water play", "Exploring objects in the environment"]],
      ["Number concepts (1–5)", ["Counting objects 1–5", "Number rhymes and songs", "Recognising numerals 1–5"]],
      ["Number operations", ["Adding one more", "Taking one away"]],
      ["Measures", ["Long and short", "Big and small", "Full and empty", "Day and night"]],
      ["Shapes and patterns", ["Circles and squares", "Copying simple patterns"]]
    ],
    "ECD B": [
      ["Mathematical play", ["Ordering objects by size", "Objects of different shapes", "Pairing and matching"]],
      ["Manipulative and block play", ["Building and stacking", "Threading beads in patterns"]],
      ["Science, mathematics and discovery play", ["Floating and sinking", "Exploring with water and sand"]],
      ["Number concepts (1–10)", ["Counting objects 1–10", "Recognising and writing numerals 1–10", "More than and less than"]],
      ["Number operations", ["Joining sets (addition) to 10", "Taking away (subtraction) within 10"]],
      ["Measures", ["Heavy and light", "Long and short, tall and short", "Money: coins and notes", "Morning, afternoon, evening"]],
      ["Shapes and patterns", ["Triangles and rectangles", "Making and completing patterns"]]
    ],
    "1": [
      ["Number concepts (0–20)", ["Counting and grouping objects 0–20", "Reading and writing numerals 0–20", "Number names to twenty", "Ordinal numbers first to tenth"]],
      ["Number operations: addition", ["Addition by joining sets", "Addition within 20", "Addition number sentences"]],
      ["Number operations: subtraction", ["Subtraction by taking away", "Subtraction within 20", "Word problems"]],
      ["Place value", ["Tens and ones", "Bundles of ten"]],
      ["Measures: money", ["Recognising coins and notes", "Buying and selling (shop play)"]],
      ["Measures: length, mass and capacity", ["Comparing lengths", "Non-standard units (hand spans, steps)", "Comparing mass and capacity"]],
      ["Measures: time", ["Days of the week", "Telling time to the hour"]],
      ["Shapes", ["Plane shapes", "Solid shapes in the environment"]],
      ["Fractions", ["Wholes and halves", "Sharing equally"]],
      ["Relationships in mathematics", ["Number patterns", "Pictographs from counted data"]]
    ],
    "2": [
      ["Number concepts (0–100)", ["Counting in 1s, 2s, 5s and 10s", "Reading and writing numerals and number names to 100", "Ordinal numbers"]],
      ["Place value", ["Tens and ones to 100", "Expanded notation", "Comparing and ordering numbers"]],
      ["Number operations: addition and subtraction", ["Addition with and without regrouping", "Subtraction with and without regrouping", "Word problems"]],
      ["Number operations: multiplication and division", ["Repeated addition", "Multiplication by 2, 5 and 10", "Sharing and grouping"]],
      ["Fractions", ["Halves and quarters", "Fractions of a set"]],
      ["Measures: money", ["Coins and notes", "Adding money and giving change"]],
      ["Measures: length, mass, capacity", ["Metres and centimetres", "Kilograms", "Litres"]],
      ["Measures: time", ["O'clock and half past", "Days, weeks and months"]],
      ["Shapes", ["Properties of plane shapes", "Solid shapes", "Lines of symmetry"]],
      ["Relationships in mathematics", ["Tally marks", "Pictographs and simple bar graphs"]]
    ],
    "3": [
      ["Number: whole numbers to 1 000", ["Numerals and words zero to one thousand", "Place value of digits", "Cardinal and ordinal numbers (first to thirtieth)", "Counting in hundreds"]],
      ["Number: approximation and numeration", ["Approximation to the nearest 10 and 100", "Estimation (0 to 1 000)", "Roman numerals I to X"]],
      ["Number: fractions and percentages", ["Proper fractions (denominators 2, 4, 5 and 10)", "Introduction to percentages"]],
      ["Operations: addition and subtraction", ["Addition of whole numbers (sum up to 1 000)", "Subtraction of whole numbers (0 to 1 000)", "Addition and subtraction of fractions with the same denominator"]],
      ["Operations: multiplication and division", ["Multiplication by a one-digit multiplier", "Division of whole numbers by a digit", "HCF and LCM"]],
      ["Operations: decimals", ["Addition of decimals (two places)", "Subtraction of decimals (two places)"]],
      ["Measures: money", ["Money up to $10,00", "Change"]],
      ["Measures: time", ["Hourly, half-hourly and quarter-hourly time", "Days, months and seasons of the year", "Conversion of time"]],
      ["Measures: mass, length, area and capacity", ["Standard masses (100 g to 1 kg)", "Length up to 10 m and perimeter", "Area in cm²", "Half litre and 1 litre"]],
      ["Measures: direction, angles and shapes", ["Direction, angles and lines", "Plane and solid shapes"]],
      ["Relationships: data handling", ["Tables", "Tally system", "Bar graphs"]]
    ],
    "4": [
      ["Number: whole numbers to 10 000", ["Numerals and words zero to ten thousand", "Place value of digits", "Ordinal numbers first to hundredth", "Comparison and approximation (nearest 10, 100, 1 000)"]],
      ["Number: numeration, fractions and decimals", ["Roman numerals I to L", "Proper fractions and mixed numbers", "Decimals up to 2 places", "Rounding off decimals to the nearest whole number"]],
      ["Operations: addition and subtraction", ["Addition of whole numbers (sum up to 10 000)", "Subtraction of whole numbers (0 to 10 000)", "HCF and LCM"]],
      ["Operations: multiplication and division", ["Multiplication with products less than 10 000", "Division of whole numbers by one digit"]],
      ["Operations: fractions", ["Addition of proper fractions with the same denominator", "Subtraction of proper fractions", "Multiplication of fractions by whole numbers"]],
      ["Measures: money and time", ["Money up to $100,00 and conversions", "Units of time and approximation of time", "am, noon, pm and midnight"]],
      ["Measures: mass, length and rate", ["Mass up to 10 kg and conversions", "Length 1 m to 100 m", "Rate: relating two measures"]],
      ["Measures: area, volume and capacity", ["Area of rectangle, square and right-angled triangle", "Volume and capacity: conversion of units"]],
      ["Measures: geometry", ["Direction, angles and lines", "Solid and plane shapes"]],
      ["Relationships: data handling", ["Tables", "Bar and column graphs", "Ready reckoners"]]
    ],
    "5": [
      ["Number: whole numbers to 100 000", ["Numerals and words zero to a hundred thousand", "Place value", "Comparison and approximation (nearest 10 to 10 000)", "Counting in thousands"]],
      ["Number: fractions, decimals and percentages", ["Proper fractions and mixed numbers", "Decimals up to 3 places and rounding off", "Percentages", "Roman numerals I to C"]],
      ["Operations: whole numbers", ["Addition (sum up to 100 000) and subtraction", "Multiplication by two-digit numbers", "Division by two-digit numbers and multiples of 10 and 100", "HCF and LCM"]],
      ["Operations: decimals", ["Addition and subtraction of decimals", "Multiplication and division of decimals by whole numbers"]],
      ["Operations: fractions and percentages", ["Addition and subtraction of fractions (up to three terms)", "Multiplication of fractions by whole numbers", "Percentages of quantities"]],
      ["Measures: money and time", ["Money up to $1 000,00 (notes and coins)", "Telling time to the nearest minute", "Units of time"]],
      ["Measures: mass, length and rate", ["Mass up to 100 kg", "Perimeter of rectangle and square", "Rate: relating two quantities"]],
      ["Measures: area, volume and capacity", ["Area of rectangle, square and triangle", "Volume and capacity of cube and cuboid"]],
      ["Measures: geometry", ["Direction (8 cardinal points), lines and angles", "Solid and plane shapes", "Polygons with up to 10 sides"]],
      ["Relationships: data handling", ["Tables and bar graphs", "Column graphs", "Pie charts and ready reckoners"]]
    ],
    "6": [
      ["Number: whole numbers to 1 000 000", ["Numerals and words to one million", "Comparison and approximation", "Estimation (0 to 1 000 000)", "Roman numerals I to D"]],
      ["Number: fractions, decimals and percentages", ["Decimals up to 6 digits (3 decimal places)", "Rounding off decimals to 2 places", "Proper fractions and mixed numbers", "Percentages"]],
      ["Operations: whole numbers", ["Addition and subtraction to 1 000 000", "HCF and LCM", "Combined operations"]],
      ["Operations: fractions and decimals", ["Addition and subtraction of fractions and mixed numbers", "Addition and subtraction of decimals", "Multiplication and division of whole numbers, fractions and decimals"]],
      ["Operations: ratio and scale", ["Expressing ratios", "Dividing quantities in a ratio", "Scale interpretation and drawing"]],
      ["Measures: money", ["Money up to $10 000,00", "Invoices", "Profit and loss"]],
      ["Measures: time, mass and length", ["Second to a century", "12-hour and 24-hour notation", "Mass from gram to tonne", "Length up to 1 000 m"]],
      ["Measures: rate, area and volume", ["Rate: S = D/T", "Area of rectangle, square, triangle and composite shapes", "Volume and capacity of regular and irregular shapes"]],
      ["Measures: geometry", ["Cardinal points", "Angles on horizontal, vertical and perpendicular lines", "Symmetry and properties of a circle"]],
      ["Relationships: data handling", ["Tables and column graphs", "Ready reckoners", "Pie charts and jagged line graphs"]]
    ],
    "7": [
      ["Number: whole numbers to 10 000 000", ["Numerals and words to ten million", "Comparison and approximation (nearest 10 to 1 000 000)", "Place value", "Roman numerals I to M"]],
      ["Number: fractions, decimals and percentages", ["Decimals up to 8 digits (3 decimal places)", "Rounding off decimals", "Proper fractions and mixed numbers", "Percentages"]],
      ["Operations: whole numbers", ["Addition and subtraction to 10 000 000", "Multiplication by three-digit numbers", "Division by three-digit numbers", "HCF, LCM and combined operations"]],
      ["Operations: fractions and decimals", ["Addition and subtraction of fractions and mixed numbers", "Multiplication and division of fractions and mixed numbers", "Operations on decimals"]],
      ["Operations: financial transactions", ["Cost price, selling price, profit and loss", "Discount, commission and interest", "Hire purchase, sales tax and VAT", "Exchange rates"]],
      ["Operations: proportion, ratio and scale", ["Proportion", "Ratio", "Scale"]],
      ["Measures: money, mass and time", ["Preparing and interpreting financial transactions", "Mass from gram to tonne", "Operations on time (12- and 24-hour)"]],
      ["Measures: length, rate, area and volume", ["Standard units of length", "Distance, speed and time", "Area of combined and irregular shapes (up to a hectare)", "Volume and capacity up to a cubic metre"]],
      ["Measures: geometry", ["Acute, obtuse, right, straight and reflex angles", "Arc and chord of a circle", "2- and 3-dimensional shapes"]],
      ["Relationships: data handling", ["Tables and bar graphs", "Column graphs and pie charts", "Ready reckoners"]],
      ["Revision and examination preparation", ["Number and operations revision", "Measures revision", "Past examination papers"]]
    ]
  };

  // ---------------- ENGLISH LANGUAGE (Listening/observing, Speaking/signing, Reading, Writing/brailling) ----------------
  T["English Language"] = {
    "infant": [
      ["Listening/observing", ["Listening to and following simple instructions", "Sound discrimination", "Rhymes, songs and stories"]],
      ["Speaking/signing", ["Greetings and introducing oneself", "Talking about pictures", "Telling news"]],
      ["Pre-reading and phonics", ["Picture reading", "Letter sounds", "Blending sounds into words"]],
      ["Reading", ["Sight words", "Reading simple sentences", "Reading short stories"]],
      ["Pre-writing and handwriting", ["Patterns and strokes", "Forming letters", "Copying words"]],
      ["Vocabulary", ["Parts of the body", "Animals and their young", "Things at home and school"]],
      ["Language structures", ["Naming words", "Doing words", "Singular and plural"]],
      ["Writing/brailling", ["Writing words", "Writing simple sentences", "Capital letters and full stops"]],
      ["Speaking/signing: stories", ["Retelling stories", "Describing objects", "Role play"]]
    ],
    "junior": [
      ["Listening/observing: sounds", ["Long and short vowel sounds", "Words with silent consonants and vowels", "Words with the same sound but different spelling and meaning"]],
      ["Listening/observing: instructions", ["Simple instructions", "A series of commands or instructions", "Responses to statements (True/False, Yes/No)"]],
      ["Speaking/signing: news and stories", ["News and story telling", "Short stories", "Stories and news from electronic media"]],
      ["Writing/brailling: dictation and spelling", ["Dictation of words and sentences", "Spelling", "Dictated short stories"]],
      ["Language structures: parts of speech", ["Nouns and pronouns", "Verbs and tenses", "Adjectives and adverbs"]],
      ["Speaking/signing: communication", ["Mood, attitude, emotions and non-verbal features", "Questions and answers", "Dialogues"]],
      ["Speaking/signing: language functions", ["Greeting, thanking and apologising", "Requesting and giving permission", "Descriptions"]],
      ["Reading: comprehension", ["Reading for main ideas", "Answering questions on a passage", "Vocabulary in context"]],
      ["Reading: fluency and enrichment", ["Fluent reading/proficient signing", "Enrichment reading", "Reading for enjoyment"]],
      ["Writing/brailling: composition", ["Narrative compositions", "Descriptive compositions", "Friendly letters"]],
      ["Writing/brailling: functional writing", ["Notices and invitations", "Messages", "Filling in forms"]]
    ],
    "upper": [
      ["Listening/observing: phonics consolidation", ["The 44 English sounds", "Diphthongs and triphthongs", "Stress and intonation"]],
      ["Listening/observing: comprehension", ["Listening to a variety of texts", "Oral comprehension", "Retelling news and stories from electronic media"]],
      ["Speaking/signing: responses and discussion", ["Responding to statements and justifying responses", "Debates and discussions", "Interviews"]],
      ["Speaking/signing: public speaking", ["Speeches", "Dialogues and role play", "Language functions"]],
      ["Language structures: sentences", ["Simple, compound and complex sentences", "Subject–verb agreement", "Conjunctions"]],
      ["Language structures: tenses and voice", ["Continuous and perfect tenses", "Active and passive voice", "Direct and indirect speech"]],
      ["Reading: comprehension", ["Literal and inferential comprehension", "Reading graphs, tables and notices", "Vocabulary: idioms and proverbs"]],
      ["Writing/brailling: summary and dictation", ["Summary writing", "Dictation of sentences from a variety of texts", "Note making"]],
      ["Writing/brailling: composition", ["Narrative compositions", "Argumentative compositions", "Descriptive compositions"]],
      ["Writing/brailling: functional writing", ["Formal letters", "Reports and minutes", "Speeches"]],
      ["Reading: literature and enrichment", ["Poetry", "Short stories and drama", "Enrichment reading"]],
      ["Examination preparation", ["Comprehension practice", "Composition practice", "Language usage revision"]]
    ]
  };

  // ---------------- INDIGENOUS LANGUAGE ----------------
  T["Indigenous Language"] = {
    "infant": [
      ["Listening/observing", ["Greetings and respect", "Family members and relationships", "Songs, rhymes and simple instructions"]],
      ["Speaking/signing", ["Talking about pictures", "Telling news", "Riddles"]],
      ["Pre-reading", ["Picture reading", "Sound recognition", "Visual discrimination"]],
      ["Syllables and sounds", ["Vowels (a e i o u)", "Simple syllables", "Blending syllables into words"]],
      ["Reading", ["Reading words", "Reading sentences", "Reading short stories"]],
      ["Handwriting", ["Writing patterns", "Writing vowels and syllables", "Copying words and sentences"]],
      ["Heritage and identity", ["Totems and clan names", "Traditional games", "Folk tales"]],
      ["Writing/brailling", ["Writing words", "Writing sentences about pictures"]],
      ["Oral literature", ["Children's songs and games", "Story telling"]]
    ],
    "junior": [
      ["Listening/observing", ["Listening comprehension", "Following instructions", "Oral narration"]],
      ["Speaking/signing", ["Conversation and etiquette", "Telling stories", "Language functions"]],
      ["Reading", ["Reading passages", "Answering comprehension questions", "Reading for meaning"]],
      ["Language structures", ["Noun classes", "Verbs and tenses", "Adjectives and descriptive words"]],
      ["Vocabulary", ["Synonyms and opposites", "Proverbs", "Idioms"]],
      ["Writing/brailling: composition", ["Narrative compositions", "Letters", "Descriptive writing"]],
      ["Oral literature", ["Folk tales", "Riddles", "Praise poetry"]],
      ["Heritage, patriotism and national identity", ["Traditional ceremonies", "Totems and taboos", "Unhu/Ubuntu/Vumunhu values"]],
      ["Poetry", ["Reading poems", "Writing simple poems"]],
      ["Writing/brailling: functional writing", ["Messages and notices", "Invitations"]]
    ],
    "upper": [
      ["Listening/observing", ["Listening comprehension", "Interviews", "Speeches"]],
      ["Speaking/signing", ["Debates", "Public speaking", "Drama"]],
      ["Reading", ["Literal and inferential comprehension", "Summary", "Novels and short stories"]],
      ["Language structures", ["Sentence structure", "Concords", "Tenses and moods", "Ideophones"]],
      ["Vocabulary", ["Proverbs and idioms", "Riddles", "Figurative language"]],
      ["Writing/brailling: composition", ["Narrative compositions", "Argumentative compositions", "Formal letters"]],
      ["Literature", ["Poetry", "Drama", "Novels"]],
      ["Heritage, patriotism and national identity", ["Marriage customs", "Rites of passage", "Traditional leadership"]],
      ["Writing/brailling: functional writing", ["Reports", "Minutes", "Speeches"]],
      ["Examination preparation", ["Comprehension practice", "Composition practice", "Language revision"]]
    ]
  };

  // ---------------- SCIENCE AND TECHNOLOGY (incl. Agriculture and ICT strands) ----------------
  T["Science and Technology"] = {
    "infant": [
      ["Health and safety: my body", ["Parts of the body", "Sense organs", "Personal hygiene"]],
      ["Health and safety: food and disease", ["Healthy foods", "Clean water", "Keeping our surroundings clean"]],
      ["Plants and animals", ["Plants around us", "Domestic and wild animals", "Caring for plants and animals"]],
      ["Materials", ["Materials around us", "Hard and soft materials", "Sorting materials"]],
      ["Energy and fuels", ["Sources of light and heat", "Safety with fire"]],
      ["Weather", ["Sunny, rainy, windy and cloudy days", "Seasons of Zimbabwe"]],
      ["Water", ["Uses of water", "Saving water"]],
      ["Design and technology", ["Tools at home", "Making toys from local materials"]],
      ["ICT tools", ["Radio, TV, phones and computers", "Handling devices with care"]]
    ],
    "junior": [
      ["Health and safety", ["Human body", "Nutrition", "Diseases", "Safety"]],
      ["Materials and structures", ["Characteristics of materials", "Natural and man-made materials", "Tools", "Structures at home"]],
      ["Energy and fuels", ["Energy and energy use", "Forms of fuel", "Safety with fuels"]],
      ["Electronics", ["Electronic devices", "Using devices correctly", "Safety when using electricity"]],
      ["Forces and magnets", ["Magnetic materials", "Magnetic force", "Pushes and pulls"]],
      ["Design and technology", ["Principles and elements of design", "Tool design and models", "Making a model from local materials"]],
      ["Water", ["Properties of water", "Pure and impure water", "Purifying water"]],
      ["Weather and climate", ["Seasons of Zimbabwe", "Weather instruments", "Recording weather"]],
      ["Soil, plants and animals", ["Local soils and their importance", "Plants in the local environment", "Uses of domestic animals"]],
      ["Agriculture", ["Compost making", "Indigenous and exotic vegetables", "Farm implements"]],
      ["ICT", ["Types of computers and peripherals", "Text input and file management", "Passwords and online safety"]],
      ["Sustainable resource management", ["Conserving natural resources", "Soil erosion", "Waste management"]]
    ],
    "upper": [
      ["Health and safety", ["Body systems", "Balanced diet", "Communicable diseases (malaria, cholera, TB, HIV and AIDS)", "First aid"]],
      ["Materials and structures", ["Elements, mixtures and compounds", "Separating mixtures", "Strong structures"]],
      ["Energy and fuels", ["Renewable and non-renewable energy", "Solar energy and biogas", "Energy conservation"]],
      ["Electronics", ["Simple circuits", "Conductors and insulators", "Series and parallel circuits"]],
      ["Forces and magnets", ["Types of forces", "Levers and pulleys", "Friction"]],
      ["Design and technology", ["The design process", "Making a working model", "Testing and improving designs"]],
      ["Water", ["The water cycle", "Water purification and storage", "Water harvesting"]],
      ["Weather and climate", ["Elements of weather", "Climate change", "Weather-related disasters"]],
      ["Soil, plants and animals", ["Soil profile and fertility", "Photosynthesis and plant nutrients", "Food chains and food webs"]],
      ["Agriculture and agri-business", ["Climate and land use", "Field crops and conservation farming (Pfumvudza/Intwasa)", "Small livestock and apiculture", "Marketing farm produce"]],
      ["ICT", ["Spreadsheets and databases", "Presentations and multimedia", "Cyber wellness, viruses and antivirus", "Search engines and e-mail"]],
      ["Landforms and maps", ["Landforms of Zimbabwe", "Map reading", "The solar system"]],
      ["Sustainable resource management", ["Pollution", "Deforestation and afforestation", "Recycling"]]
    ]
  };

  // ---------------- SOCIAL SCIENCE (Heritage-Social Studies + Family, Religion and Moral Education) ----------------
  T["Social Science"] = {
    "ECD A": [
      ["Identity: myself and my family", ["Myself and my family", "Myself and my friends", "Myself and my school"]],
      ["Cultural heritage", ["Our language and dress", "Our food", "Respect and good manners"]],
      ["My country", ["The National Anthem", "National colours and the National Flag"]],
      ["Rights and responsibilities", ["Child protection at home and school", "Basic needs"]],
      ["Shelter", ["Types of shelter", "Need for shelter"]],
      ["Work and leisure", ["Work at home and school", "Indigenous and modern games"]],
      ["Safety", ["Safety at home and school", "Fire and water safety"]]
    ],
    "ECD B": [
      ["Identity: myself and my family", ["Myself and my family", "Family norms and values", "Roles of family members"]],
      ["Cultural heritage", ["Norms and values: respect and hospitality", "Indigenous foods and utensils"]],
      ["My country", ["National Anthem and School Pledge", "National Flag and colours"]],
      ["Rights and responsibilities", ["Child protection", "Responsibilities of parents and children"]],
      ["Shelter", ["Different types of shelter", "Basic reasons for shelter"]],
      ["Social services", ["Responsibility tasks in the family", "Sharing and helping"]],
      ["Transport and communication", ["Means of transport", "Road safety rules"]],
      ["Work and leisure", ["Work at home and school", "Games we play"]]
    ],
    "1": [
      ["Identity: family history and local heritage", ["Myself and my friends", "Relationships in the family", "Family norms and values"]],
      ["Cultural heritage", ["Unhu/Ubuntu/Vumunhu", "Customs and common courtesies", "Security at home, community and school"]],
      ["National history, sovereignty and governance", ["My country and its cultural groups", "National Anthem, colours and Flag", "National School Pledge"]],
      ["Rights and responsibilities", ["Child protection", "Roles at home and school"]],
      ["Shelter", ["Shelter at school and in the neighbourhood", "Shelter and heritage sites"]],
      ["Social services and volunteerism", ["Helping the vulnerable in the family"]],
      ["Production and consumption of goods", ["Sources of food", "Food production at home"]],
      ["Transport and communication", ["Need for and types of transport", "Means of communication"]],
      ["Work, leisure and safety", ["Use of leisure time", "Veld fires: causes and prevention"]],
      ["Family and religion", ["Religion in the family", "Prayer and good behaviour"]]
    ],
    "2": [
      ["Identity: family history and local heritage", ["Advantages of living in a family", "Relatives and family heroes", "Family and community relationships"]],
      ["Cultural heritage", ["Important aspects of village and community", "Family socialisation", "School and family rules"]],
      ["National history, sovereignty and governance", ["National Anthem and symbols", "National events and celebrations", "Cultural groups and languages"]],
      ["Rights and responsibilities", ["Entitlements, rights and responsibilities of children", "Division of labour at home and school"]],
      ["Shelter", ["Need for shelter", "Effects of family size on shelter"]],
      ["Social services and volunteerism", ["The role of the community in helping the vulnerable"]],
      ["Production and consumption of goods", ["Indigenous and modern ways of growing and storing food", "Indigenous methods of preserving food"]],
      ["Transport and communication", ["Modes of transport", "Traffic rules", "Indigenous and modern communication"]],
      ["Work, leisure and safety", ["Kinds of work in the community", "Floods and their effects"]],
      ["Family and religion", ["Religion in the community", "Sacred places"]]
    ],
    "3": [
      ["Identity: family history and local heritage", ["Family genealogies and family trees", "Family names and totems", "Purpose of the totem system", "Local heroes and heroines"]],
      ["Cultural heritage", ["Friendship and relationships", "Family ceremonies and rituals", "Indigenous and modern children's games"]],
      ["National history, sovereignty and governance", ["National events and celebrations", "Symbols of unity", "The need for rules and laws"]],
      ["Entitlements, rights and responsibilities", ["Rights and responsibilities of children", "Gender equity", "Child protection"]],
      ["Shelter", ["Functions of family buildings", "Materials used to make shelter"]],
      ["Social services and volunteerism", ["Government as a social service provider", "Helping the needy"]],
      ["Natural heritage: goods and services", ["Natural resources", "Food and cash crops", "Forms of wealth and barter trade"]],
      ["Transport and communication", ["Workers in the transport industry", "Modern forms of communication"]],
      ["Work and leisure", ["Occupations in the community", "Leisure facilities"]],
      ["Religion and morals", ["Concept of religion", "Indigenous religion", "Moral values: honesty and respect"]],
      ["Environmental issues", ["Deforestation", "Afforestation"]]
    ],
    "4": [
      ["Identity: family history and local heritage", ["Roles and status of family members", "Family aspirations and gatherings", "Indigenous processing tools", "Local shrines and monuments"]],
      ["Cultural heritage", ["Family ceremonies and rituals: birth, marriage and death", "Customs of different cultural groups", "Indigenous medicines and cultural practices"]],
      ["National history, sovereignty and governance", ["The early people of Zimbabwe: Khoisan and Bantu", "Contribution of the early people to our heritage", "Local government: rural, urban and metropolitan", "Roles of village head, headman, chief and councillor"]],
      ["Entitlements, rights and responsibilities", ["Child protection in the community", "Substance abuse", "Rules and laws that protect children"]],
      ["Shelter", ["Indigenous forms of shelter", "Shelter in other countries"]],
      ["Social services and volunteerism", ["Local social service providers and their functions"]],
      ["Natural heritage: goods and services", ["Conservation of natural resources", "Types of industries", "Banking"]],
      ["Transport and communication", ["Increasing need for transport", "Major roads and railways in Zimbabwe"]],
      ["Work and leisure", ["Reasons for work", "Sport and arts as forms of work"]],
      ["Religion and morals", ["Christianity", "Islam and other religions", "Conflict and conflict management"]],
      ["Environmental issues", ["Drought: causes and mitigation", "Pollution"]]
    ],
    "5": [
      ["Identity: family history and local heritage", ["Types of family: nuclear, polygamous, child-headed, one-parent", "Family and the surrounding community", "Human migration", "Languages and cultures in Zimbabwe"]],
      ["Cultural heritage", ["Rites of passage for boys and girls", "Heirship within the family", "Children's games"]],
      ["National history, sovereignty and governance", ["Pre-colonial kingdoms: Mutapa, Rozvi and Ndebele", "Effects of first contact with Europeans", "Development of provinces"]],
      ["Entitlements, rights and responsibilities", ["The rights of the child", "Citizenship: rights and responsibilities", "Abuse and reporting abuse"]],
      ["Shelter", ["Shelter and heritage sites", "Health and safety in shelter designs"]],
      ["Social services and volunteerism", ["Prominent people and organisations in voluntary work"]],
      ["Natural heritage: goods and services", ["Productive sectors: agriculture, mining, fishing", "Income, expenditure and budgeting", "Enterprise skills and self-reliance"]],
      ["Transport and communication", ["Development of transport and communication", "Ports and links with other countries"]],
      ["Work and leisure", ["Employment creation in Zimbabwe", "Work and leisure in the past and present"]],
      ["Religion and health", ["Religion and abuse", "Religion and gender", "Healthy living"]],
      ["Environmental issues", ["Environmental conservation", "Disaster risk management"]]
    ],
    "6": [
      ["Identity: family history and local heritage", ["Clans of Zimbabwe", "Cultural values of motherhood and fatherhood", "Significance of customs, beliefs, folklore, songs and dances"]],
      ["Cultural heritage", ["Courtship practices of different cultural groups", "Marriage: civil and customary", "Age of consent"]],
      ["National history, sovereignty and governance", ["Systems of governance: egalitarian, autocracy, democracy", "Structures and functions of central government", "Colonisation of Zimbabwe", "First Chimurenga/Umvukela"]],
      ["Entitlements, rights and responsibilities", ["The law-making process in Zimbabwe", "Gender stereotypes and equity in the workplace", "Role of the police and judiciary"]],
      ["Shelter", ["Development of settlements in Zimbabwe", "Siting of shelter in urban and rural areas"]],
      ["Social services and volunteerism", ["Provision of social services in Zimbabwe", "Government departments and institutions"]],
      ["Natural heritage: goods and services", ["Land as a basic means of production", "Manufacturing and distribution of goods"]],
      ["Transport and communication", ["Importance of transport, communication and ICT", "Transporting goods by rail, road, air and sea"]],
      ["Work and leisure", ["Enterprise skills", "Tourism in Zimbabwe", "Occupational safety"]],
      ["Religion, morals and values", ["Religions of Africa", "Religion and sexuality", "Religion, HIV and AIDS"]],
      ["Environmental issues", ["Poverty", "HIV and AIDS", "ICT development"]]
    ],
    "7": [
      ["Identity: family history and local heritage", ["Marriage relationships", "Different languages and cultures of Zimbabwe", "Custodians of culture", "Preservation of heritage sites"]],
      ["Cultural heritage", ["Healthy boy–girl relationships", "Effects of age on marriage and population growth", "Child bearing"]],
      ["National history, sovereignty and governance", ["Second Chimurenga/Umvukela and sovereignty", "Independence and self-governance", "The Land Reform Programme", "Zimbabwe in regional and international organisations"]],
      ["Entitlements, rights and responsibilities", ["Elections", "Ownership of property and inheritance", "Consumer rights", "Gender-based protection"]],
      ["Shelter", ["Problems and solutions to shortages of shelter", "Ways of acquiring accommodation"]],
      ["Social services and volunteerism", ["Voluntary and humanitarian organisations", "Participation in voluntary work"]],
      ["Natural heritage: goods and services", ["National strategic reserves", "Imports and exports", "Indigenous and contemporary food preservation"]],
      ["Transport and communication", ["Choice of mode of transport", "Maps and charts for travel", "Disasters in the transport industry"]],
      ["Work and leisure", ["Human capital development", "Self-reliance and employment creation", "Protection of workers' rights"]],
      ["Religion, morals and values", ["Religions of the world", "National value systems", "Religion, technology and enterprise"]],
      ["Environmental issues", ["Desertification: causes, effects and solutions", "Pollution: causes, effects and solutions"]],
      ["Revision and examination preparation", ["Heritage and identity revision", "Governance and rights revision", "Past examination papers"]]
    ]
  };

  // ---------------- PHYSICAL EDUCATION AND ARTS (PE, Sport, Mass Displays, Visual and Performing Arts) ----------------
  T["Physical Education and Arts"] = {
    "infant": [
      ["Human body", ["Parts of the human body", "Left and right orientation"]],
      ["Safety and health", ["Safety rules in and around the playing area", "Play to keep healthy and fit", "Personal hygiene and eating habits"]],
      ["Balances and locomotion", ["Static and dynamic balances", "Walking, running, hopping and skipping"]],
      ["Coordination and game skills", ["Throwing and catching", "Kicking and striking", "Traditional games"]],
      ["Kids athletics and aquatics", ["Running and jumping games", "Water safety"]],
      ["Mass displays", ["Simple formations", "Rhythmic movement to music"]],
      ["Visual arts", ["Drawing and colouring", "Modelling with clay", "Collage and weaving"]],
      ["Performing arts", ["Singing and rhythm", "Traditional dances", "Role play and drama"]],
      ["History and culture in the arts", ["Traditional musical instruments", "Our songs and dances"]]
    ],
    "junior": [
      ["Physical education: human body and health", ["Body parts and fitness", "Safety and health in sport", "Healthy eating"]],
      ["Kids athletics", ["Sprints and relays", "Jumps", "Throws"]],
      ["Game skills: invasion games", ["Soccer skills", "Netball skills", "Handball skills"]],
      ["Game skills: net, striking and target games", ["Volleyball basics", "Cricket and rounders", "Target and traditional games"]],
      ["Educational gymnastics", ["Rolls", "Balances", "Simple sequences"]],
      ["Aquatic skills", ["Water safety", "Floating and gliding"]],
      ["Mass displays", ["Music for displays", "Background art", "Arena acts and formations"]],
      ["Visual arts: the creative process", ["Drawing and shading", "Colour mixing and painting", "Craft: basketry, pottery and beadwork"]],
      ["Performing arts: the creative process and performance", ["Singing and instruments (mbira, marimba, drums)", "Traditional dances of Zimbabwe", "Drama and role play"]],
      ["Aesthetic values and appreciation", ["Zimbabwean stone sculpture and crafts", "Appreciating local artists"]]
    ],
    "upper": [
      ["Physical education: fitness and wellness", ["Components of fitness", "Nutrition for sport", "First aid in sport"]],
      ["Kids athletics", ["Middle-distance running", "High jump and long jump", "Shot put"]],
      ["Game skills: invasion games", ["Soccer tactics", "Netball tactics", "Basketball basics"]],
      ["Game skills: net, striking, target and adventure games", ["Volleyball", "Cricket and softball", "Adventure and outdoor games"]],
      ["Educational gymnastics", ["Vaults", "Sequences and routines"]],
      ["Officiating and fair play", ["Rules and refereeing", "Sportsmanship"]],
      ["Mass displays", ["Choreographed routines", "Background art", "Rehearsals and performance"]],
      ["Visual arts", ["Perspective drawing and still life", "Poster and textile design", "Stone and wood carving, recycled art"]],
      ["Performing arts", ["Music notation and ensemble performance", "Dance composition", "Script writing and stage performance"]],
      ["Aesthetic values, history and arts enterprise", ["Art history of Zimbabwe", "Critiquing art works", "Selling art works and arts festivals"]]
    ]
  };

  const METHODS = {
    "Mathematics": ["Demonstration", "Discovery", "Question and answer", "Group work", "Problem solving", "Games and puzzles", "Explanation", "Individual practice", "Use of concrete objects", "Field tour"],
    "English Language": ["Discussion", "Role play", "Question and answer", "Reading aloud", "Group work", "Dramatisation", "Story telling", "Explanation", "Pair work", "Dictation"],
    "Indigenous Language": ["Discussion", "Story telling", "Role play", "Question and answer", "Song and recitation", "Group work", "Dramatisation", "Reading aloud", "Resource person"],
    "Science and Technology": ["Experimentation", "Observation", "Demonstration", "Field tour", "Discussion", "Group work", "Project-based learning", "Question and answer", "E-learning"],
    "Social Science": ["Discussion", "Field tour", "Resource person", "Role play", "Story telling", "Question and answer", "Group work", "Research", "Case studies", "Debate"],
    "Physical Education and Arts": ["Demonstration", "Drills", "Practice", "Games", "Peer coaching", "Whole–part–whole", "Performance", "Exhibition", "Imitation"]
  };

  const MEDIA = {
    "Mathematics": ["Counters", "Bottle tops", "Number charts", "Abacus", "Flash cards", "Rulers and metre rule", "Shape cut-outs", "Real or play money", "Clock face", "Bundles of sticks", "Measuring containers", "Scale", "Calculators", "Graph charts"],
    "English Language": ["Flash cards", "Picture charts", "Story books", "Word cards", "Learner's Book", "Dictionary", "Sentence strips", "Newspapers", "Radio / audio recordings", "Realia"],
    "Indigenous Language": ["Flash cards", "Picture charts", "Story books", "Syllable charts", "Realia", "Learner's Book", "Resource person", "Traditional artefacts"],
    "Science and Technology": ["Specimens", "Charts", "Realia", "Magnifying glass", "Batteries, wires and bulbs", "Containers and water", "Local materials", "Models", "Thermometer", "Garden tools", "Computer / tablet"],
    "Social Science": ["Pictures", "Maps", "Charts", "Artefacts", "National Flag", "Resource person", "Newspapers", "Globe", "Videos", "Religious texts"],
    "Physical Education and Arts": ["Balls", "Whistle", "Cones and markers", "Skipping ropes", "Bean bags", "Hoops", "Crayons and paints", "Clay", "Musical instruments", "Costumes", "Audio player"]
  };

  const OBJECTIVES = {
    "Mathematics": ["explain the concept of {s}", "solve problems involving {s}", "use {s} in real-life situations", "demonstrate {s} using concrete objects", "complete written exercises on {s} accurately", "identify and describe {s}"],
    "English Language": ["listen and respond appropriately to {s}", "read and talk about {s}", "use correct language when dealing with {s}", "write correctly about {s}", "identify examples of {s}", "demonstrate understanding of {s} through activities"],
    "Indigenous Language": ["talk about {s} confidently", "read and answer questions on {s}", "use correct language structures in {s}", "write about {s}", "appreciate heritage values found in {s}"],
    "Science and Technology": ["identify and describe {s}", "carry out simple investigations on {s}", "explain the importance of {s}", "record and present observations on {s}", "relate {s} to everyday life", "design or make a simple device related to {s}"],
    "Social Science": ["describe {s}", "explain the importance of {s}", "appreciate their heritage through {s}", "discuss {s} in groups", "relate {s} to their family and community", "demonstrate values learnt from {s}"],
    "Physical Education and Arts": ["demonstrate skills in {s}", "perform {s} safely", "work cooperatively during {s}", "create work based on {s}", "appreciate {s}", "explain the importance of {s} for health and culture"]
  };

  const COMPETENCIES = ["Critical thinking", "Problem solving", "Communication", "Collaboration", "Creativity",
    "Leadership", "Technology and innovation", "Heritage appreciation", "Unhu/Ubuntu/Vumunhu", "Self-management",
    "Decision making", "Enterprise", "Patriotism"];

  const PROVINCES = ["Bulawayo", "Harare", "Manicaland", "Mashonaland Central", "Mashonaland East",
    "Mashonaland West", "Masvingo", "Matabeleland North", "Matabeleland South", "Midlands"];

  const GREETINGS = {
    morning: ["Mangwanani", "Livukile", "Good morning"],
    afternoon: ["Masikati", "Litshonile", "Good afternoon"],
    evening: ["Manheru", "Lihlwile", "Good evening"]
  };

  // Older saved schemes used these names; map them onto the 2024 learning areas.
  const LEGACY = {
    "English": "English Language", "Heritage-Social Studies": "Social Science",
    "Family, Religion and Moral Education": "Social Science", "Agriculture": "Science and Technology",
    "Information and Communication Technology": "Science and Technology",
    "Visual and Performing Arts": "Physical Education and Arts", "Physical Education": "Physical Education and Arts"
  };

  function band(grade) {
    if (/ECD/.test(grade) || grade === "1" || grade === "2") return "infant";
    if (grade === "3" || grade === "4" || grade === "5") return "junior";
    return "upper";
  }

  function topicsFor(subject, grade) {
    const s = T[LEGACY[subject] || subject];
    if (!s) return [];
    return s[grade] || s[band(grade)] || (/ECD/.test(grade) ? s["ECD B"] || s["1"] : null) || [];
  }

  return { GRADES, LANGUAGES, SUBJECTS, SUBJECT_INFO, TOPICS: T, METHODS, MEDIA, OBJECTIVES, COMPETENCIES, PROVINCES, GREETINGS, LEGACY, band, topicsFor };
})();
