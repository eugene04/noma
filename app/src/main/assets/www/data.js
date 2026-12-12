/* Noma – built-in curriculum starter data for Zimbabwean primary schools.
 * Topics are STARTER suggestions modelled on the Heritage-Based Curriculum
 * learning areas. Teachers can edit every generated row and add their own
 * topics (Menu → My Topic Bank) to match the official MoPSE syllabus.
 * Format: subject -> level -> [ [topic, [sub-topics...]], ... ]
 * Levels: "ECD", "1".."7", or bands "infant" (ECD–2), "junior" (3–5), "upper" (6–7).
 */
window.NOMA_DATA = (function () {
  const GRADES = ["ECD A", "ECD B", "1", "2", "3", "4", "5", "6", "7"];

  const LANGUAGES = ["ChiShona", "isiNdebele", "Tonga", "Venda", "Shangani (Xitsonga)", "Kalanga",
    "Nambya", "Sesotho", "Setswana", "Chichewa", "isiXhosa", "Chibarwe", "Koisan", "Sign Language"];

  const SUBJECTS = ["Mathematics", "English", "Indigenous Language", "Science and Technology",
    "Heritage-Social Studies", "Agriculture", "Visual and Performing Arts", "Physical Education",
    "Information and Communication Technology", "Family, Religion and Moral Education"];

  const TOPICS = {
    "Mathematics": {
      "ECD": [
        ["Pre-number concepts", ["Sorting objects by colour", "Sorting by size and shape", "Matching and pairing", "Comparing more and less"]],
        ["Numbers 1–5", ["Counting objects 1–5", "Recognising numerals 1–5", "Number rhymes and songs"]],
        ["Numbers 6–10", ["Counting objects 6–10", "Recognising numerals 6–10", "Ordering numbers 1–10"]],
        ["Shapes in our environment", ["Circles and squares", "Triangles and rectangles", "Shapes around the home"]],
        ["Patterns", ["Copying simple patterns", "Making patterns with beads and seeds", "Completing patterns"]],
        ["Measures", ["Long and short", "Heavy and light", "Full and empty"]],
        ["Time", ["Day and night", "Morning, afternoon, evening", "Daily routines"]],
        ["Money", ["Recognising coins and notes", "Playing shop"]],
        ["Position and direction", ["In, on, under", "In front of and behind", "Left and right"]]
      ],
      "1": [
        ["Number concepts 0–20", ["Counting objects 0–20", "Reading and writing numerals 0–20", "Number names to twenty", "Ordinal numbers first to fifth"]],
        ["Addition within 20", ["Joining sets", "Addition using counters", "Addition number sentences"]],
        ["Subtraction within 20", ["Taking away from sets", "Subtraction using counters", "Subtraction number sentences"]],
        ["Place value", ["Tens and ones", "Building numbers with bundles of sticks"]],
        ["Money", ["Identifying coins and notes", "Simple buying and selling"]],
        ["Measures: length and mass", ["Comparing lengths", "Measuring with hand spans and footsteps", "Comparing mass"]],
        ["Measures: capacity and time", ["Comparing capacity", "Days of the week", "Telling time: o'clock"]],
        ["Geometry", ["2D shapes", "3D objects in the environment", "Lines: straight and curved"]],
        ["Fractions", ["Whole and half", "Sharing equally"]],
        ["Data handling", ["Collecting data by counting", "Pictographs"]],
        ["Patterns and sequences", ["Number patterns", "Shape patterns"]]
      ],
      "2": [
        ["Numbers 0–100", ["Counting in ones, twos, fives and tens", "Reading and writing numerals to 100", "Number names to 100", "Ordinal numbers to tenth"]],
        ["Place value", ["Tens and ones to 100", "Expanded notation", "Comparing and ordering numbers"]],
        ["Addition", ["Addition without regrouping", "Addition with regrouping", "Word problems on addition"]],
        ["Subtraction", ["Subtraction without regrouping", "Subtraction with regrouping", "Word problems on subtraction"]],
        ["Multiplication", ["Repeated addition", "Multiplication by 2, 5 and 10"]],
        ["Division", ["Sharing equally", "Grouping"]],
        ["Fractions", ["Halves and quarters", "Fractions of a set"]],
        ["Money", ["Coins and notes", "Adding money", "Shopping activities"]],
        ["Measures", ["Measuring length in metres", "Mass in kilograms", "Capacity in litres", "Time: half past and o'clock"]],
        ["Geometry", ["2D shapes and their properties", "3D objects", "Symmetry"]],
        ["Data handling", ["Tally marks", "Pictographs and simple bar graphs"]]
      ],
      "3": [
        ["Numbers to 1 000", ["Counting in hundreds", "Reading and writing numerals to 1 000", "Place value: hundreds, tens and ones", "Comparing and ordering numbers"]],
        ["Addition and subtraction", ["Addition of 3-digit numbers", "Subtraction of 3-digit numbers", "Word problems"]],
        ["Multiplication", ["Multiplication tables 2–5", "Multiplying 2-digit by 1-digit numbers", "Word problems on multiplication"]],
        ["Division", ["Division as sharing and grouping", "Division with remainders"]],
        ["Fractions", ["Halves, thirds, quarters", "Equivalent fractions", "Comparing fractions"]],
        ["Money", ["Adding and subtracting money", "Change and budgets"]],
        ["Measures", ["Length: m and cm", "Mass: kg and g", "Capacity: l and ml", "Time: quarter past and quarter to"]],
        ["Geometry", ["Properties of 2D shapes", "Angles: right angles", "Lines of symmetry"]],
        ["Data handling", ["Collecting data", "Bar graphs", "Interpreting graphs"]]
      ],
      "4": [
        ["Numbers to 10 000", ["Reading and writing numbers to 10 000", "Place value and expanded notation", "Rounding off to nearest 10 and 100", "Roman numerals I–XX"]],
        ["Addition and subtraction", ["Adding 4-digit numbers", "Subtracting 4-digit numbers", "Problem solving"]],
        ["Multiplication and division", ["Multiplication tables 6–10", "Multiplying by 2-digit numbers", "Long division by 1-digit numbers"]],
        ["Fractions and decimals", ["Proper and improper fractions", "Mixed numbers", "Introduction to decimals (tenths)"]],
        ["Money", ["Money calculations", "Simple shopping bills"]],
        ["Measures", ["Converting units of length", "Perimeter", "Time: 12-hour clock and calendar", "Mass and capacity problems"]],
        ["Geometry", ["Types of angles", "Parallel and perpendicular lines", "Properties of quadrilaterals"]],
        ["Data handling", ["Tables and bar graphs", "Mode"]],
        ["Patterns and algebra", ["Number patterns", "Finding missing numbers"]]
      ],
      "5": [
        ["Numbers to 100 000", ["Place value to 100 000", "Rounding off", "Factors and multiples", "Prime numbers"]],
        ["Operations", ["Addition and subtraction of large numbers", "Long multiplication", "Long division by 2-digit numbers", "Order of operations"]],
        ["Fractions", ["Adding and subtracting fractions", "Multiplying fractions", "Fractions of quantities"]],
        ["Decimals", ["Tenths and hundredths", "Adding and subtracting decimals", "Converting fractions to decimals"]],
        ["Percentages", ["Meaning of percentage", "Converting fractions to percentages"]],
        ["Money", ["Profit and loss", "Budgeting"]],
        ["Measures", ["Area of rectangles and squares", "Perimeter", "Time: 24-hour clock", "Volume by counting cubes"]],
        ["Geometry", ["Measuring angles with a protractor", "Triangles", "Circles: radius and diameter"]],
        ["Data handling", ["Line graphs", "Mean, mode and median"]]
      ],
      "6": [
        ["Numbers to 1 000 000", ["Place value to millions", "HCF and LCM", "Square numbers and square roots", "Directed numbers"]],
        ["Fractions and decimals", ["Operations on fractions", "Division of fractions", "Operations on decimals"]],
        ["Percentages", ["Percentage of a quantity", "Simple interest", "Discount and commission"]],
        ["Ratio and proportion", ["Ratio", "Direct proportion", "Rates"]],
        ["Algebra", ["Algebraic expressions", "Simplifying expressions", "Simple equations"]],
        ["Measures", ["Area of triangles", "Volume of cuboids", "Speed, distance and time"]],
        ["Geometry", ["Angles on a straight line", "Angles in a triangle", "Constructions with ruler and compasses", "Nets of 3D shapes"]],
        ["Data handling", ["Pie charts", "Averages"]],
        ["Probability", ["Likely and unlikely events", "Simple probability"]]
      ],
      "7": [
        ["Number", ["Place value to ten millions", "Indices", "Standard form", "Number bases (introduction)"]],
        ["Fractions, decimals and percentages", ["Mixed operations", "Percentage increase and decrease", "Simple and compound interest"]],
        ["Ratio, rate and proportion", ["Sharing in ratio", "Inverse proportion", "Exchange rates"]],
        ["Algebra", ["Substitution", "Linear equations", "Word problems using equations"]],
        ["Measures", ["Circumference and area of circles", "Volume and capacity", "Time and timetables", "Scale drawing"]],
        ["Geometry", ["Properties of polygons", "Bearings and directions", "Transformations: reflection and translation"]],
        ["Statistics", ["Data collection and tables", "Graphs and interpretation", "Mean, median, mode and range"]],
        ["Probability", ["Probability scale", "Calculating probability"]],
        ["Revision for Grade 7 examinations", ["Number revision", "Measures and geometry revision", "Past examination papers"]]
      ]
    },

    "English": {
      "infant": [
        ["Listening and speaking", ["Greetings and introductions", "Following simple instructions", "Rhymes and songs", "Talking about my family"]],
        ["Pre-reading skills", ["Picture reading", "Left-to-right orientation", "Visual discrimination"]],
        ["Phonics", ["Letter sounds a–m", "Letter sounds n–z", "Blending sounds", "Two- and three-letter words"]],
        ["Reading", ["Sight words", "Reading simple sentences", "Reading short stories"]],
        ["Pre-writing and handwriting", ["Patterns and strokes", "Forming lower case letters", "Forming capital letters", "Copying words"]],
        ["Vocabulary", ["Parts of the body", "Animals and their young ones", "Colours and shapes", "Things in the classroom"]],
        ["Grammar", ["Naming words (nouns)", "Doing words (verbs)", "Singular and plural", "Using a and an"]],
        ["Writing", ["Writing words", "Writing simple sentences", "Capital letters and full stops"]],
        ["Oral expression", ["Telling news", "Describing pictures", "Story telling"]]
      ],
      "junior": [
        ["Listening and speaking", ["Listening for information", "Giving and following directions", "Oral reports", "Debates and discussions"]],
        ["Reading comprehension", ["Reading for main ideas", "Answering questions on a passage", "Reading for detail", "Inferring meaning"]],
        ["Vocabulary", ["Synonyms and antonyms", "Homophones", "Using the dictionary", "Topic vocabulary: health and hygiene"]],
        ["Grammar: nouns and pronouns", ["Common and proper nouns", "Collective nouns", "Personal pronouns"]],
        ["Grammar: verbs and tenses", ["Simple present tense", "Simple past tense", "Future tense", "Irregular verbs"]],
        ["Grammar: adjectives and adverbs", ["Describing words", "Comparison of adjectives", "Adverbs of manner"]],
        ["Punctuation", ["Capital letters, full stops and question marks", "Commas", "Apostrophes"]],
        ["Composition writing", ["Narrative compositions", "Descriptive compositions", "Friendly letters"]],
        ["Functional writing", ["Notices and invitations", "Messages", "Filling in forms"]],
        ["Literature", ["Folk tales", "Poems", "Story elements: characters and setting"]]
      ],
      "upper": [
        ["Listening and speaking", ["Listening comprehension", "Public speaking", "Interviews", "Debates"]],
        ["Reading comprehension", ["Literal comprehension", "Inferential comprehension", "Summary writing", "Reading graphs and tables"]],
        ["Vocabulary", ["Idioms and proverbs", "Prefixes and suffixes", "Words often confused", "Topic vocabulary: environment"]],
        ["Grammar: sentence structure", ["Simple, compound and complex sentences", "Subject–verb agreement", "Conjunctions"]],
        ["Grammar: tenses", ["Continuous tenses", "Perfect tenses", "Active and passive voice"]],
        ["Grammar: speech", ["Direct speech", "Indirect (reported) speech", "Question tags"]],
        ["Composition writing", ["Narrative compositions", "Argumentative compositions", "Descriptive compositions"]],
        ["Functional writing", ["Formal letters", "Reports", "Speeches and minutes"]],
        ["Literature", ["Poetry appreciation", "Short stories", "Drama"]],
        ["Examination skills", ["Comprehension practice", "Composition practice", "Language usage revision"]]
      ]
    },

    "Indigenous Language": {
      "infant": [
        ["Listening and speaking (Kuteerera nekutaura)", ["Greetings and respect", "Family members and relationships", "Songs and rhymes", "Simple instructions"]],
        ["Pre-reading", ["Picture reading", "Sound recognition", "Visual discrimination"]],
        ["Syllables and sounds", ["Vowels (a e i o u)", "Simple syllables", "Blending syllables into words"]],
        ["Reading", ["Reading words", "Reading sentences", "Reading short stories"]],
        ["Handwriting", ["Writing patterns", "Writing vowels and syllables", "Copying words and sentences"]],
        ["Culture and heritage", ["Totems and clan names", "Traditional games", "Folk tales (ngano/izinganekwane)"]],
        ["Vocabulary", ["Animals", "Foods", "Household items"]],
        ["Writing", ["Writing words", "Writing sentences about pictures"]],
        ["Oral literature", ["Riddles", "Children's games and songs", "Story telling"]]
      ],
      "junior": [
        ["Listening and speaking", ["Listening comprehension", "Oral narration", "Conversation and etiquette"]],
        ["Reading comprehension", ["Reading passages", "Answering questions", "Reading for meaning"]],
        ["Grammar", ["Noun classes", "Verbs", "Adjectives and descriptive words", "Tenses"]],
        ["Vocabulary", ["Synonyms and opposites", "Proverbs (tsumo/izaga)", "Idioms"]],
        ["Composition writing", ["Narrative compositions", "Letters", "Descriptive writing"]],
        ["Oral literature", ["Folk tales", "Riddles", "Praise poetry"]],
        ["Culture and heritage", ["Traditional ceremonies", "Totems and taboos", "Unhu/Ubuntu values"]],
        ["Poetry", ["Reading poems", "Writing simple poems"]],
        ["Functional writing", ["Messages and notices", "Invitations"]]
      ],
      "upper": [
        ["Listening and speaking", ["Debates", "Speeches", "Interviews"]],
        ["Reading comprehension", ["Literal and inferential questions", "Summary", "Novels and short stories"]],
        ["Grammar", ["Sentence structure", "Concords", "Tenses and moods", "Ideophones"]],
        ["Vocabulary", ["Proverbs and idioms", "Riddles", "Figurative language"]],
        ["Composition writing", ["Narrative compositions", "Argumentative compositions", "Formal letters"]],
        ["Literature", ["Poetry", "Drama", "Novels"]],
        ["Culture and heritage", ["Marriage customs", "Rites of passage", "Traditional leadership"]],
        ["Functional writing", ["Reports", "Minutes", "Speeches"]],
        ["Examination skills", ["Comprehension practice", "Composition practice", "Grammar revision"]]
      ]
    },

    "Science and Technology": {
      "infant": [
        ["Myself", ["Parts of the body", "Sense organs", "Personal hygiene"]],
        ["Plants", ["Parts of a plant", "Plants around us", "Caring for plants"]],
        ["Animals", ["Domestic and wild animals", "Animal homes", "Animal food"]],
        ["Health and nutrition", ["Healthy foods", "Clean water", "Keeping our surroundings clean"]],
        ["Weather", ["Sunny, rainy, windy, cloudy days", "Seasons", "Dressing for the weather"]],
        ["Materials", ["Materials around us", "Hard and soft materials", "Sorting materials"]],
        ["Energy", ["Sources of light", "Sources of heat", "Safety with fire"]],
        ["Simple machines and tools", ["Tools at home", "Making toys from local materials"]],
        ["Technology in the home", ["Electrical appliances", "Safety with electricity"]]
      ],
      "junior": [
        ["Health and hygiene", ["Personal hygiene", "Communicable diseases", "HIV and AIDS awareness", "First aid"]],
        ["Plants", ["Parts of a plant and their functions", "Germination", "Uses of plants"]],
        ["Animals", ["Classification of animals", "Life cycles of insects", "Animal adaptations"]],
        ["The human body", ["The digestive system", "Teeth and their care", "The skeleton"]],
        ["Matter and materials", ["States of matter", "Properties of materials", "Changes of state"]],
        ["Energy", ["Forms of energy", "Electricity: simple circuits", "Conductors and insulators"]],
        ["Weather and climate", ["Weather instruments", "Recording weather", "The water cycle"]],
        ["Soil", ["Types of soil", "Soil erosion", "Soil conservation"]],
        ["Technology and design", ["Simple machines", "Design and make a model", "Using local materials"]]
      ],
      "upper": [
        ["Human body systems", ["Respiratory system", "Circulatory system", "Reproductive health and puberty"]],
        ["Health", ["Nutrition and balanced diet", "Diseases: malaria, cholera, TB", "Drug and substance abuse"]],
        ["Plants and ecosystems", ["Photosynthesis", "Food chains and food webs", "Conservation of natural resources"]],
        ["Matter", ["Elements, mixtures and compounds", "Separating mixtures", "Acids and bases (indicators)"]],
        ["Energy and electricity", ["Series and parallel circuits", "Renewable energy: solar and biogas", "Energy conservation"]],
        ["Forces and machines", ["Types of forces", "Levers and pulleys", "Friction"]],
        ["Earth and space", ["The solar system", "Day and night", "Phases of the moon"]],
        ["Environment", ["Pollution", "Climate change", "Waste management and recycling"]],
        ["Technology and innovation", ["Design process", "Making a working model", "ICT tools in science"]]
      ]
    },

    "Heritage-Social Studies": {
      "infant": [
        ["Myself and my family", ["My name and age", "Family members", "Roles in the family"]],
        ["Our home", ["Types of houses", "Keeping the home clean", "Safety at home"]],
        ["Our school", ["People at school", "School rules", "Caring for school property"]],
        ["Our community", ["People who help us", "Places in the community", "Community workers"]],
        ["Culture and heritage", ["Totems", "Traditional foods", "Traditional dress and dances"]],
        ["National symbols", ["The national flag", "The national anthem", "The Zimbabwe Bird"]],
        ["Unhu/Ubuntu", ["Respect for elders", "Sharing and caring", "Good manners"]],
        ["Transport and communication", ["Means of transport", "Road safety", "Ways of communicating"]],
        ["Children's rights and responsibilities", ["My rights", "My responsibilities"]]
      ],
      "junior": [
        ["Family and community", ["Extended family", "Kinship terms", "Family responsibilities"]],
        ["Heritage", ["Heritage sites in Zimbabwe", "Great Zimbabwe", "Preserving our heritage"]],
        ["National identity", ["National symbols", "National holidays", "Provinces of Zimbabwe"]],
        ["Local government", ["Village and ward leadership", "Traditional leaders", "Councils"]],
        ["Map work", ["Directions", "Simple maps and keys", "Map of Zimbabwe"]],
        ["Resources", ["Natural resources", "Using resources wisely", "Wildlife conservation"]],
        ["Religion and values", ["Religions in Zimbabwe", "Moral values", "Unhu/Ubuntu/Vumunhu"]],
        ["Economic activities", ["Farming", "Mining", "Trade and markets"]],
        ["Safety and disasters", ["Road safety", "Natural disasters", "Child protection"]]
      ],
      "upper": [
        ["History of Zimbabwe", ["Early states: Great Zimbabwe, Mutapa, Rozvi", "Colonisation", "The liberation struggle", "Independence"]],
        ["Governance", ["The Constitution of Zimbabwe", "Arms of government", "Elections and citizenship"]],
        ["Heritage", ["National heroes", "Heritage sites and museums", "Indigenous knowledge systems"]],
        ["Map work", ["Scale and distance", "Latitude and longitude", "Physical features of Zimbabwe"]],
        ["Zimbabwe and the world", ["SADC", "African Union", "United Nations"]],
        ["Economic development", ["Industry", "Tourism", "Entrepreneurship"]],
        ["Human rights", ["Rights of the child", "Gender equality", "Responsibilities of citizens"]],
        ["Environment", ["Land degradation", "Climate change", "Sustainable development"]],
        ["Religion and morality", ["Religious tolerance", "Moral decision making", "Rites of passage"]]
      ]
    },

    "Agriculture": {
      "infant": [
        ["Plants around us", ["Food plants", "Planting seeds", "Watering plants"]],
        ["Animals around us", ["Farm animals", "Caring for animals", "Animal products"]],
        ["Our garden", ["Garden tools", "Keeping the garden clean"]],
        ["Food", ["Foods from plants", "Foods from animals", "Traditional foods"]]
      ],
      "junior": [
        ["Soil", ["Soil types", "Soil fertility", "Compost making"]],
        ["Crop production", ["Land preparation", "Planting and spacing", "Weeding and watering", "Harvesting"]],
        ["Horticulture", ["Vegetable gardening", "Nursery beds", "Transplanting"]],
        ["Animal husbandry", ["Poultry keeping", "Rabbits", "Goats and cattle"]],
        ["Pests and diseases", ["Common crop pests", "Natural pest control"]],
        ["Farm tools", ["Identifying tools", "Care and safety of tools"]],
        ["Food security", ["Storage of crops", "Food preservation", "Pfumvudza/Intwasa conservation farming"]],
        ["Agri-business", ["Selling farm produce", "Record keeping"]]
      ],
      "upper": [
        ["Soil science", ["Soil profile", "Soil conservation methods", "Fertilisers and manure"]],
        ["Crop husbandry", ["Field crops: maize, small grains", "Crop rotation", "Irrigation methods"]],
        ["Horticulture", ["Orchards", "Vegetable production", "Pest and disease control"]],
        ["Livestock production", ["Poultry production", "Cattle management", "Animal health"]],
        ["Conservation agriculture", ["Pfumvudza/Intwasa", "Mulching", "Water harvesting"]],
        ["Farm management", ["Farm records", "Budgeting", "Marketing produce"]],
        ["Agriculture and climate", ["Climate-smart agriculture", "Drought-tolerant crops"]],
        ["Agricultural technology", ["Farm machinery", "ICT in agriculture"]]
      ]
    },

    "Visual and Performing Arts": {
      "infant": [
        ["Drawing and colouring", ["Free drawing", "Colouring within lines", "Primary colours"]],
        ["Modelling", ["Modelling with clay", "Making toys"]],
        ["Music", ["Singing songs", "Rhythm and clapping", "Traditional musical instruments"]],
        ["Dance", ["Traditional dances", "Movement to music"]],
        ["Drama", ["Role play", "Imitating animals"]],
        ["Craft", ["Paper folding", "Collage", "Weaving with grass"]]
      ],
      "junior": [
        ["Drawing and painting", ["Shading", "Colour mixing", "Painting landscapes"]],
        ["Craft and design", ["Basketry and weaving", "Pottery", "Bead work"]],
        ["Music", ["Singing in parts", "Playing mbira and marimba", "Composing simple songs"]],
        ["Dance", ["Traditional dances of Zimbabwe", "Choreography"]],
        ["Theatre", ["Drama and role play", "Puppetry"]],
        ["Art appreciation", ["Zimbabwean stone sculpture", "Local artists"]]
      ],
      "upper": [
        ["Drawing and painting", ["Perspective", "Still life", "Poster design"]],
        ["Sculpture and craft", ["Stone and wood carving", "Textile design", "Recycled art"]],
        ["Music", ["Music notation", "Ensemble performance", "Song writing"]],
        ["Dance and theatre", ["Dance composition", "Script writing", "Stage performance"]],
        ["Arts entrepreneurship", ["Selling art works", "Arts festivals"]],
        ["Art appreciation", ["Art history of Zimbabwe", "Critiquing art works"]]
      ]
    },

    "Physical Education": {
      "infant": [
        ["Body awareness", ["Body parts and movement", "Balance"]],
        ["Locomotor skills", ["Walking, running, hopping", "Skipping and jumping"]],
        ["Manipulative skills", ["Throwing and catching", "Kicking a ball"]],
        ["Traditional games", ["Nhodo/Amagenda", "Dunhu/Skipping games"]],
        ["Health and safety", ["Warm up and cool down", "Safety during play"]],
        ["Mass displays", ["Simple formations", "Rhythmic movement"]]
      ],
      "junior": [
        ["Athletics", ["Sprints", "Relays", "Long jump"]],
        ["Ball games", ["Soccer skills", "Netball skills", "Volleyball basics"]],
        ["Gymnastics", ["Rolls", "Balances", "Simple sequences"]],
        ["Traditional games", ["Rules of traditional games", "Playing traditional games"]],
        ["Health and fitness", ["Fitness tests", "Healthy lifestyles"]],
        ["Mass displays", ["Formations", "Display routines"]]
      ],
      "upper": [
        ["Athletics", ["Middle distance running", "High jump", "Shot put"]],
        ["Ball games", ["Soccer tactics", "Netball tactics", "Basketball basics"]],
        ["Gymnastics", ["Vaults", "Routines"]],
        ["Fitness and wellness", ["Components of fitness", "Nutrition for sport", "First aid in sport"]],
        ["Officiating", ["Rules and refereeing", "Fair play"]],
        ["Mass displays", ["Choreographed routines", "Rehearsals and performance"]]
      ]
    },

    "Information and Communication Technology": {
      "infant": [
        ["ICT tools around us", ["Radio, TV and phones", "Computers and tablets"]],
        ["Using devices safely", ["Handling devices with care", "Screen time"]],
        ["Parts of a computer", ["Monitor, keyboard and mouse", "Switching on and off"]],
        ["Using the mouse and keyboard", ["Clicking and dragging", "Typing letters"]]
      ],
      "junior": [
        ["Computer hardware", ["Input devices", "Output devices", "Storage devices"]],
        ["Operating a computer", ["Starting and shutting down", "Files and folders"]],
        ["Word processing", ["Typing text", "Formatting text", "Saving and printing"]],
        ["Drawing programs", ["Drawing shapes", "Colouring pictures"]],
        ["The internet", ["What is the internet", "Online safety"]],
        ["Coding", ["Sequences and instructions", "Simple block coding"]]
      ],
      "upper": [
        ["Computer systems", ["Hardware and software", "Care and maintenance"]],
        ["Word processing", ["Tables and images", "Creating documents"]],
        ["Spreadsheets", ["Entering data", "Simple formulas", "Charts"]],
        ["Presentations", ["Creating slides", "Presenting"]],
        ["Internet and email", ["Searching for information", "Email", "Cyber safety and digital citizenship"]],
        ["Programming", ["Algorithms", "Block coding projects"]]
      ]
    },

    "Family, Religion and Moral Education": {
      "infant": [
        ["My family", ["Family members", "Love in the family"]],
        ["Good behaviour", ["Saying thank you and sorry", "Sharing", "Obedience"]],
        ["Religious stories", ["Stories of creation", "Stories of kindness"]],
        ["Special days", ["Religious festivals", "Family celebrations"]]
      ],
      "junior": [
        ["The family", ["Roles of family members", "Family values"]],
        ["Religions in Zimbabwe", ["African Traditional Religion", "Christianity", "Islam and other religions"]],
        ["Moral values", ["Honesty", "Respect", "Responsibility"]],
        ["Sacred places and practices", ["Places of worship", "Prayer and rituals"]],
        ["Unhu/Ubuntu/Vumunhu", ["Caring for others", "Community service"]],
        ["Conflict resolution", ["Causes of conflict", "Peaceful resolution"]]
      ],
      "upper": [
        ["Family and society", ["Marriage and family life", "Child rights and abuse prevention"]],
        ["Comparative religion", ["Beliefs about God", "Religious leaders", "Religious tolerance"]],
        ["Moral issues", ["Drug and substance abuse", "Corruption", "Peer pressure"]],
        ["Rites of passage", ["Birth rituals", "Initiation", "Death and burial customs"]],
        ["Leadership and service", ["Qualities of a good leader", "Service to the community"]],
        ["Values for life", ["Integrity", "Self-control", "Decision making"]]
      ]
    }
  };

  const METHODS = {
    "Mathematics": ["Demonstration", "Discovery", "Question and answer", "Group work", "Problem solving", "Games and puzzles", "Explanation", "Individual practice", "Use of concrete objects"],
    "English": ["Discussion", "Role play", "Question and answer", "Reading aloud", "Group work", "Dramatisation", "Story telling", "Explanation", "Pair work", "Dictation"],
    "Indigenous Language": ["Discussion", "Story telling", "Role play", "Question and answer", "Song and recitation", "Group work", "Dramatisation", "Reading aloud"],
    "Science and Technology": ["Experimentation", "Observation", "Demonstration", "Field trip", "Discussion", "Group work", "Project work", "Question and answer"],
    "Heritage-Social Studies": ["Discussion", "Field trip", "Resource person", "Role play", "Story telling", "Question and answer", "Group work", "Research"],
    "Agriculture": ["Practical work", "Demonstration", "Field trip", "Discussion", "Project work", "Observation", "Resource person"],
    "Visual and Performing Arts": ["Demonstration", "Practical work", "Performance", "Exhibition", "Group work", "Imitation", "Discussion"],
    "Physical Education": ["Demonstration", "Drills", "Practice", "Games", "Peer coaching", "Whole–part–whole"],
    "Information and Communication Technology": ["Demonstration", "Hands-on practice", "Pair work", "Discussion", "Project work", "Explanation"],
    "Family, Religion and Moral Education": ["Discussion", "Story telling", "Role play", "Resource person", "Case studies", "Question and answer", "Debate"]
  };

  const MEDIA = {
    "Mathematics": ["Counters", "Bottle tops", "Number charts", "Abacus", "Flash cards", "Rulers and metre rule", "Shape cut-outs", "Real money / play money", "Clock face", "Bundles of sticks", "Measuring containers", "Scale", "Chalkboard illustrations"],
    "English": ["Flash cards", "Picture charts", "Story books", "Word cards", "Charts", "Learner's Book", "Dictionary", "Sentence strips", "Newspapers", "Realia"],
    "Indigenous Language": ["Flash cards", "Picture charts", "Story books", "Syllable charts", "Realia", "Learner's Book", "Resource person", "Traditional artefacts"],
    "Science and Technology": ["Specimens", "Charts", "Realia", "Magnifying glass", "Batteries, wires and bulbs", "Containers and water", "Local materials", "Models", "Thermometer"],
    "Heritage-Social Studies": ["Pictures", "Maps", "Charts", "Artefacts", "National flag", "Resource person", "Newspapers", "Globe"],
    "Agriculture": ["Garden tools", "Seeds", "Soil samples", "Charts", "Manure", "Watering cans", "School garden", "Specimens"],
    "Visual and Performing Arts": ["Crayons and paints", "Clay", "Drawing paper", "Musical instruments", "Costumes", "Local materials", "Pictures of artworks", "Audio player"],
    "Physical Education": ["Balls", "Whistle", "Cones and markers", "Skipping ropes", "Bean bags", "Hoops", "Stopwatch"],
    "Information and Communication Technology": ["Computer / tablet", "Smartphone", "Projector", "Keyboard charts", "Worksheets", "Charts"],
    "Family, Religion and Moral Education": ["Pictures", "Charts", "Religious texts", "Resource person", "Case-study cards", "Story books"]
  };

  const OBJECTIVES = {
    "Mathematics": ["explain the concept of {s}", "solve problems involving {s}", "use {s} in real-life situations", "demonstrate {s} using concrete objects", "complete written exercises on {s}", "identify and describe {s}"],
    "English": ["listen and respond appropriately to {s}", "read and talk about {s}", "use correct language when dealing with {s}", "write sentences/paragraphs on {s}", "identify examples of {s}", "demonstrate understanding of {s} through activities"],
    "Indigenous Language": ["talk about {s} confidently", "read and answer questions on {s}", "use correct language structures in {s}", "write about {s}", "appreciate cultural values found in {s}"],
    "Science and Technology": ["identify and describe {s}", "carry out simple investigations on {s}", "explain the importance of {s}", "record observations on {s}", "relate {s} to everyday life"],
    "Heritage-Social Studies": ["describe {s}", "explain the importance of {s}", "appreciate their heritage through {s}", "discuss {s} in groups", "relate {s} to their community"],
    "Agriculture": ["describe {s}", "carry out practical activities on {s}", "explain the importance of {s}", "demonstrate safe practices during {s}"],
    "Visual and Performing Arts": ["demonstrate skills in {s}", "create work based on {s}", "appreciate {s}", "perform/display {s} to others"],
    "Physical Education": ["demonstrate skills in {s}", "perform {s} safely", "work cooperatively during {s}", "explain the importance of {s} for health"],
    "Information and Communication Technology": ["identify {s}", "demonstrate {s} on a device", "use {s} safely and responsibly", "explain the uses of {s}"],
    "Family, Religion and Moral Education": ["discuss {s}", "explain the values in {s}", "demonstrate good behaviour related to {s}", "appreciate different views on {s}"]
  };

  const COMPETENCIES = ["Critical thinking", "Problem solving", "Communication", "Collaboration", "Creativity",
    "Leadership", "Technological skills", "Heritage appreciation", "Unhu/Ubuntu/Vumunhu", "Self-management", "Numeracy", "Literacy"];

  const PROVINCES = ["Bulawayo", "Harare", "Manicaland", "Mashonaland Central", "Mashonaland East",
    "Mashonaland West", "Masvingo", "Matabeleland North", "Matabeleland South", "Midlands"];

  const GREETINGS = {
    morning: ["Mangwanani", "Livukile", "Good morning"],
    afternoon: ["Masikati", "Litshonile", "Good afternoon"],
    evening: ["Manheru", "Lihlwile", "Good evening"]
  };

  function band(grade) {
    if (/ECD/.test(grade) || grade === "1" || grade === "2") return "infant";
    if (grade === "3" || grade === "4" || grade === "5") return "junior";
    return "upper";
  }

  function topicsFor(subject, grade) {
    const s = TOPICS[subject];
    if (!s) return [];
    const key = /ECD/.test(grade) ? "ECD" : grade;
    return s[key] || s[band(grade)] || (key === "ECD" ? s["1"] : null) || [];
  }

  return { GRADES, LANGUAGES, SUBJECTS, TOPICS, METHODS, MEDIA, OBJECTIVES, COMPETENCIES, PROVINCES, GREETINGS, band, topicsFor };
})();
