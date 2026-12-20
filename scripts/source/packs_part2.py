"""
Wave 1 IEP Progress Monitoring Packs: Part 2 (PM-06 to PM-10)
Reading (Literal/Inferential, Main Idea), Writing (5-Sentence Paragraph, Revising/Editing), Math (Word Problem Operations)
10 distinct probes each = 50 probes. Every probe has MC, T/F, Fill-in-the-Blank, and Open-Ended + Complete Answer Key.
"""

def _build_pm06():
    items = [
        (
            "Geothermal Heating in Iceland",
            "Nearly nine out of ten homes in Iceland are heated using geothermal energy pumped from deep underground hot springs. Engineers drill wells into volcanic rock to pipe naturally heated water into radiators and greenhouses, allowing residents to grow fresh tomatoes even during dark, freezing winters.",
            "What can the reader infer about why Iceland grows tomatoes in geothermal greenhouses?",
            ["Outdoor winter weather in Iceland is too cold and dark for tomatoes to grow naturally.", "Iceland has no soil anywhere on the island.", "Geothermal water freezes inside radiators.", "Tomatoes cannot grow in sunlight."],
            0,
            ("Literal: Roughly nine out of ten homes in Iceland use geothermal heating.", True),
            ("Literal: Iceland pumps hot water from ocean icebergs.", False),
            ["geothermal", "volcanic rock", "greenhouses", "nine out of ten"],
            "Engineers drill into ______________ to reach naturally heated underground water.", "volcanic rock",
            "Heated ______________ let Icelanders grow fresh tomatoes in winter.", "greenhouses",
            "Answer both: (1) Where does geothermal heat come from? (2) Why is this energy helpful in Iceland?",
            "Geothermal heat comes from... It is helpful in Iceland because...",
            "1 pt: States heat comes from underground hot springs/volcanic rock AND infers it keeps homes warm/grows food despite cold winters."
        ),
        (
            "How Camels Survive Desert Heat",
            "Contrary to popular myth, a camel's hump stores fatty tissue rather than liquid water. When food is scarce on long desert journeys, the camel's body converts that fat into energy and moisture. Meanwhile, thick double eyelashes and closable nostrils keep blowing sand out of its eyes and lungs.",
            "Why does the author mention double eyelashes and closable nostrils?",
            ["To show camels have multiple body adaptations built for harsh desert sandstorms.", "To prove camels prefer living near oceans.", "To explain why camels cannot see at night.", "To argue that camels do not need humps."],
            0,
            ("Literal: A camel's hump stores fatty tissue rather than liquid water.", True),
            ("Inferential: Camels would struggle in sandstorms if their nostrils stayed wide open.", True),
            ["fatty tissue", "eyelashes", "sand", "moisture"],
            "A camel's hump stores ______________ that converts into energy and ______________.", "fatty tissue",
            "Closable nostrils keep blowing ______________ out of a camel's lungs.", "sand",
            "Explain one common myth about camels that this passage corrects.",
            "One myth corrected by the passage is...",
            "1 pt: Explains people think humps store liquid water, whereas they actually store fatty tissue."
        ),
        (
            "The First Transcontinental Railroad",
            "Completed in May 1869 at Promontory Summit, Utah, the Transcontinental Railroad linked the eastern and western coasts of the United States by steel track. Before the golden spike was driven, traveling from New York to California by wagon or ship could take six dangerous months; afterward, passengers made the journey in about one week.",
            "What can you infer about how the railroad affected trade and travel in the 1860s?",
            ["It dramatically sped up cross-country travel and made moving goods much safer and faster.", "It caused people to prefer six-month wagon trips.", "It only connected cities inside Utah.", "It slowed down mail delivery across the country."],
            0,
            ("Literal: The railroad was completed at Promontory Summit, Utah, in May 1869.", True),
            ("Literal: After the railroad opened, the cross-country trip still took six months.", False),
            ["May 1869", "golden spike", "six months", "one week"],
            "Before the railroad, traveling coast to coast took about ______________.", "six months",
            "After the ______________ was driven, the same trip took about ______________.", "golden spike",
            "Compare coast-to-coast travel before and after May 1869 using two details from the text.",
            "Before May 1869, travel... After May 1869, travel...",
            "1 pt: Contrasts 6 dangerous months by wagon/ship with about 1 week by train."
        ),
        (
            "Bioluminescent Deep-Sea Fish",
            "Hundreds of meters below the ocean surface, sunlight vanishes completely. To survive in total darkness, deep-sea anglerfish produce their own chemical light called bioluminescence. A glowing lure dangles above the anglerfish's wide jaws, drawing curious small prey straight toward dinner.",
            "Why do deep-sea anglerfish need bioluminescence?",
            ["Because there is no sunlight in the deep ocean, so glowing light helps attract prey.", "To warn ships sailing on the ocean surface.", "To help underwater coral grow faster.", "Because anglerfish live only in bright tide pools."],
            0,
            ("Literal: Bioluminescence is chemical light produced by living organisms.", True),
            ("Literal: Bright sunlight reaches every depth of the ocean floor.", False),
            ["bioluminescence", "sunlight", "lure", "prey"],
            "Deep below the surface, ______________ vanishes completely.", "sunlight",
            "The anglerfish's glowing ______________ attracts small ______________.", "lure",
            "In your own words, explain how the anglerfish uses its glowing body part to survive.",
            "The anglerfish survives in the dark ocean by...",
            "1 pt: Explains it dangles a glowing chemical-light lure above its jaws to draw small prey close enough to eat."
        ),
        (
            "Why Leaves Change Color in Autumn",
            "During spring and summer, tree leaves appear bright green because they are packed with chlorophyll, a pigment that captures sunlight to make food. As autumn days grow shorter and cooler, trees stop producing chlorophyll. Once the green fades away, hidden yellow and orange pigments finally become visible.",
            "What can the reader infer about the yellow and orange pigments in leaves?",
            ["They were already present in the leaves during summer, hidden behind green chlorophyll.", "They fall from rain clouds onto the trees in October.", "They only appear on evergreen pine needles.", "They are created when snow melts on the branches."],
            0,
            ("Literal: Chlorophyll captures sunlight so trees can make food.", True),
            ("Literal: Shorter, cooler autumn days cause trees to make extra chlorophyll.", False),
            ["chlorophyll", "sunlight", "shorter", "yellow and orange"],
            "Green ______________ captures ______________ to help trees make food.", "chlorophyll",
            "When green fades in autumn, hidden ______________ pigments show through.", "yellow and orange",
            "Explain step by step what causes green leaves to turn yellow or orange in the fall.",
            "First, autumn days grow... Next, trees stop... Finally...",
            "1 pt: Explains shorter/cooler days -> trees stop making green chlorophyll -> hidden yellow/orange pigments become visible."
        ),
        (
            "Origami in Modern Engineering",
            "The traditional Japanese art of paper folding, known as origami, now inspires modern aerospace engineers. Satellites need large solar panels to gather power in space, yet rockets have narrow cargo bays. By using origami fold patterns, engineers pack wide solar arrays tightly inside a rocket and unfold them smoothly in orbit.",
            "Why did aerospace engineers look to origami for help with satellites?",
            ["Origami fold patterns let huge solar panels fit inside narrow rockets and unfold cleanly.", "Paper is stronger than aluminum in outer space.", "Satellites do not need solar power in orbit.", "Rockets are wide enough to carry unfolded panels easily."],
            0,
            ("Literal: Rockets have narrow cargo bays compared to wide satellite solar arrays.", True),
            ("Literal: Origami was invented by modern rocket engineers.", False),
            ["origami", "solar panels", "cargo bays", "orbit"],
            "Rockets have narrow ______________, so large panels must fold tightly.", "cargo bays",
            "Once in ______________, the folded solar arrays open smoothly.", "orbit",
            "Explain how an ancient art form solves a modern space-travel problem.",
            "Origami solves a modern engineering problem because...",
            "1 pt: Links paper-folding geometry to compacting wide solar panels into small rocket bays and unfolding them in space."
        ),
        (
            "How Echoes Measure Ocean Depth",
            "Before sonar existed, sailors lowered heavy lead weights on knotted ropes to guess how deep the ocean was. Today, research ships send sound pulses straight down toward the seafloor and time how long the echo takes to bounce back. Because sound travels at a known speed in water, scientists can map underwater mountains with remarkable precision.",
            "What can you infer about why sonar replaced knotted ropes?",
            ["Sonar is much faster, easier, and more accurate for mapping deep underwater terrain.", "Knotted ropes worked better for mapping underwater mountains.", "Sound pulses cannot travel through ocean water.", "Sailors no longer care about ocean depth."],
            0,
            ("Literal: Scientists time how long sound echoes take to return from the seafloor.", True),
            ("Literal: Research ships still rely mainly on knotted ropes to map the ocean floor.", False),
            ["sonar", "sound pulses", "echo", "mountains"],
            "Modern ships send ______________ toward the seafloor and time the returning ______________.", "sound pulses",
            "Timing echoes lets scientists map underwater ______________ accurately.", "mountains",
            "Compare the old method and the modern method of measuring ocean depth.",
            "In the past, sailors used... Today, scientists use...",
            "1 pt: Contrasts lowering lead weights on knotted ropes with timing sonar sound-pulse echoes."
        ),
        (
            "The Value of Earthworms in Soil",
            "Gardeners often celebrate when they spot earthworms wiggling through damp soil. As earthworms burrow underground, they carve tiny tunnels that let air and rainwater reach plant roots. Their digestion of dead leaves also leaves behind nutrient-rich castings that act like natural fertilizer for growing vegetables.",
            "Why would a gardener be pleased rather than annoyed to find earthworms in a vegetable bed?",
            ["Earthworms aerate the soil and create natural fertilizer that helps vegetables grow.", "Earthworms eat all the ripe vegetables above ground.", "Earthworms block rainwater from reaching roots.", "Earthworms turn garden soil into solid rock."],
            0,
            ("Literal: Earthworm tunnels help air and rainwater reach plant roots.", True),
            ("Literal: Earthworm castings harm growing vegetables.", False),
            ["tunnels", "plant roots", "castings", "fertilizer"],
            "Burrowing earthworms carve tiny ______________ that bring air and water to ______________.", "tunnels",
            "Nutrient-rich earthworm ______________ act as natural ______________.", "castings",
            "Name two ways earthworms improve garden soil according to the passage.",
            "Two ways earthworms improve garden soil are... and...",
            "1 pt: Lists both (1) tunneling so air/water reach roots and (2) turning dead leaves into nutrient-rich fertilizer/castings."
        ),
        (
            "Why Bridges Have Expansion Joints",
            "If you drive across a long steel bridge, you may hear a rhythmic thump every few seconds as your tires cross metal teeth called expansion joints. Steel expands slightly in hot summer sun and shrinks in freezing winter air. Without those small gaps to absorb movement, the rigid bridge deck could buckle or crack.",
            "What would likely happen if engineers built a long steel bridge without expansion joints?",
            ["Temperature changes could cause the bridge surface to buckle or crack.", "Cars would drive faster across the bridge.", "The steel would stop changing size in summer heat.", "Winter air would make the bridge longer."],
            0,
            ("Literal: Steel expands in summer heat and shrinks in cold winter air.", True),
            ("Literal: Expansion joints are decorative stripes painted on the road.", False),
            ["expansion joints", "expands", "shrinks", "buckle"],
            "Steel ______________ in hot summer weather and ______________ in freezing winter air.", "expands",
            "Metal gaps called ______________ prevent the bridge deck from cracking.", "expansion joints",
            "Explain why drivers hear a rhythmic thump when crossing long steel bridges.",
            "Drivers hear a thump because their tires cross...",
            "1 pt: Explains tires cross metal expansion joints placed to absorb thermal expansion/contraction safely."
        ),
        (
            "How Guide Dogs Navigate Busy Streets",
            "Guide dogs undergo months of specialized training to help people who are blind travel safely through bustling cities. Besides stopping automatically at curbs and stairs, a trained guide dog practices 'intelligent disobedience'—refusing a forward command if an approaching car or hidden hazard makes crossing unsafe.",
            "Why is 'intelligent disobedience' an essential skill for a guide dog?",
            ["It allows the dog to protect its handler from unseen dangers like oncoming traffic.", "It teaches the dog to ignore all commands permanently.", "It helps the dog run faster across busy streets.", "It replaces the need for training at curbs and stairs."],
            0,
            ("Literal: Guide dogs are trained to stop automatically at curbs and stairs.", True),
            ("Inferential: A guide dog should always walk forward even if a car is speeding toward the crosswalk.", False),
            ["curbs", "intelligent disobedience", "hazard", "blind"],
            "Guide dogs stop automatically at ______________ and stairs.", "curbs",
            "Refusing an unsafe forward command is called ______________.", "intelligent disobedience",
            "Explain in your own words what 'intelligent disobedience' means and give one example from the text.",
            "Intelligent disobedience means... For example, ...",
            "1 pt: Defines it as refusing a command when danger exists and cites an approaching car or hidden hazard."
        ),
    ]
    probes = []
    for title, stim, mcq, opts, ans, tf1, tf2, wb, f1p, f1a, f2p, f2a, oeq, scaf, rub in items:
        probes.append({
            "title": title,
            "directions": "Read the passage carefully. Answer both literal (directly stated) and inferential (between-the-lines) questions.",
            "stimulus_label": "Grade-Level Passage",
            "stimulus": stim,
            "mc": {"q": mcq, "options": opts, "ans": ans},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": wb,
            "fill": [{"prompt": f1p, "ans": f1a}, {"prompt": f2p, "ans": f2a}],
            "open_ended": {"q": oeq, "scaffold": scaf, "rubric": rub},
        })
    return {
        "pack_id": "PM-06",
        "short_title": "Literal & Inferential Comprehension",
        "tpt_title": "Literal & Inferential Reading IEP Progress Monitoring 10 Probes Gr 6-8",
        "domain": "Reading Comprehension",
        "grade_band": "6-8",
        "criteria": "80% accuracy (5/6 pts) during 2 of 3 trials",
        "accommodations": "chunked text, question-type cues, sentence frames",
        "deidentified_goal": "By ___/___/20___, given an instructional-level passage and accommodations as needed, _______________ will answer literal and inference-based text comprehension questions with at least 80% accuracy during 2 out of 3 consecutive progress monitoring trials.",
        "tpt_subjects": ["Reading Comprehension", "Special Education"],
        "seo_keywords": "literal and inferential comprehension progress monitoring, middle school IEP reading goals, grades 6-8 special education, RTI MTSS intervention, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm07():
    items = [
        (
            "How Sea Otters Stay Warm",
            "Unlike whales and seals, sea otters do not have a thick layer of blubber to protect them from icy ocean water. Instead, they rely on the densest fur of any animal on Earth, with up to one million hairs per square inch. Otters spend hours grooming their fur to trap tiny insulating air bubbles and eat large amounts of clams and urchins to keep their body heat high.",
            "What is the main idea of this passage?",
            ["Sea otters stay warm in cold ocean water using super-dense fur, grooming, and high-energy food.", "Sea otters have thicker blubber than whales.", "Clams and urchins live only in warm water.", "Sea otters rarely groom their fur."],
            0,
            ("Key detail: Sea otters trap tiny air bubbles in their dense fur for insulation.", True),
            ("Key detail: Sea otters have a thick layer of blubber like seals.", False),
            ["blubber", "one million", "air bubbles", "body heat"],
            "Sea otters have up to ______________ hairs per square inch of fur.", "one million",
            "Grooming traps insulating ______________ against the icy ocean water.", "air bubbles",
            "State the main idea and list two supporting key details from the passage.",
            "Main Idea: ... Two key details are... and...",
            "1 pt: States main idea (how sea otters stay warm) + 2 details (dense fur, grooming air bubbles, eating clams/urchins)."
        ),
        (
            "Why Recycling Aluminum Saves Energy",
            "Recycling a single aluminum soda can makes a surprisingly big difference for the planet. Making a new can from recycled metal uses 95 percent less energy than mining and refining raw bauxite ore from the ground. Best of all, aluminum can be melted down and reused endlessly without losing its strength.",
            "Which sentence states the main idea?",
            ["Recycling aluminum saves huge amounts of energy and lets metal be reused endlessly.", "Soda cans are made from raw wood pulp.", "Aluminum loses strength after being recycled once.", "Mining bauxite ore uses less energy than recycling."],
            0,
            ("Key detail: Recycled aluminum uses 95 percent less energy than making new metal from ore.", True),
            ("Key detail: Aluminum can only be recycled two times before breaking down.", False),
            ["95 percent", "bauxite ore", "endlessly", "strength"],
            "Recycling aluminum uses ______________ less energy than mining raw ______________.", "95 percent",
            "Aluminum can be reused ______________ without losing its ______________.", "endlessly",
            "Write the main idea and two key details that support it.",
            "The main idea is... Supporting details include...",
            "1 pt: Main idea (benefits of recycling aluminum) + 2 details (95% less energy, endlessly reusable without losing strength)."
        ),
        (
            "How Penguins Stay Safe in Huddles",
            "During harsh Antarctic winters, emperor penguins survive freezing winds by forming massive huddles. Hundreds of penguins stand shoulder to shoulder to share body heat and block icy gusts. To keep things fair, birds on the freezing outer edge slowly shuffle toward the warm center while warmer penguins rotate outward.",
            "What is the main idea of the passage?",
            ["Emperor penguins survive freezing Antarctic winters by taking turns in warm group huddles.", "Emperor penguins build wooden shelters in Antarctica.", "Only the biggest penguins stand in the warm center.", "Antarctic winters are mild and sunny."],
            0,
            ("Key detail: Penguins rotate positions so birds on the cold edge move toward the warm center.", True),
            ("Key detail: Emperor penguins survive winter by standing far apart from each other.", False),
            ["huddles", "body heat", "rotate", "Antarctic"],
            "Penguins stand shoulder to shoulder in ______________ to share ______________.", "huddles",
            "Birds on the cold outer edge slowly ______________ toward the warm center.", "rotate",
            "Summarize the main idea and two key details in your own words.",
            "The main idea is... Two key details are...",
            "1 pt: Main idea (penguins huddle to stay warm in winter) + 2 details (block wind/share heat, rotate positions fairly)."
        ),
        (
            "Why Stretching Matters Before Sports",
            "Taking five minutes to warm up and stretch before playing sports helps keep your body safe and ready. Gentle movement increases blood flow to muscles, making them more flexible and less likely to pull or strain. Athletes who warm up properly also react faster and feel less sore the next day.",
            "What is the main idea of this passage?",
            ["Warming up and stretching before sports prepares muscles, prevents injury, and improves performance.", "Athletes should skip stretching to save five minutes.", "Stretching stops blood from flowing to muscles.", "Only professional swimmers need to warm up."],
            0,
            ("Key detail: Warming up increases blood flow to muscles.", True),
            ("Key detail: Stretching makes athletes more likely to strain a muscle.", False),
            ["five minutes", "blood flow", "flexible", "sore"],
            "Gentle movement boosts ______________ to muscles so they stay ______________.", "blood flow",
            "Athletes who warm up react faster and feel less ______________ the next day.", "sore",
            "State the main idea and list two benefits of warming up from the passage.",
            "Main Idea: ... Two benefits are... and...",
            "1 pt: Main idea (importance of warming up/stretching) + 2 details (blood flow/flexibility, fewer strains, faster reaction, less soreness)."
        ),
        (
            "How Fireflies Communicate with Light",
            "On warm summer evenings, fireflies flash glowing patterns across backyards and meadows to send messages. Each species of firefly uses its own special blink code to help males and females recognize one another in the dark. Some fireflies also flash bright warnings to tell hungry birds and frogs that they taste bitter.",
            "What is the main idea of the passage?",
            ["Fireflies use flashing light patterns to communicate with mates and warn away predators.", "All firefly species blink at the exact same speed.", "Fireflies only glow during snowy winter afternoons.", "Birds love eating glowing fireflies."],
            0,
            ("Key detail: Each firefly species has its own unique blink code.", True),
            ("Key detail: Fireflies flash light to attract hungry frogs.", False),
            ["blink code", "species", "warnings", "bitter"],
            "Each firefly ______________ uses a special ______________ to find mates.", "species",
            "Bright flashes also serve as ______________ to predators that fireflies taste ______________.", "warnings",
            "Write the main idea and two key details showing how fireflies use light.",
            "The main idea is... Fireflies use light to... and to...",
            "1 pt: Main idea (fireflies communicate with light) + 2 details (species blink codes for mates, warning predators of bitter taste)."
        ),
        (
            "The Role of School Crossing Guards",
            "Every morning and afternoon, crossing guards stand at busy intersections to keep students safe on their way to school. Wearing bright reflective vests and holding bold stop signs, they halt oncoming traffic before signaling children to walk. Their watchful eyes help families feel confident when students walk or bike to class.",
            "What is the main idea of this passage?",
            ["Crossing guards use visibility gear and careful traffic control to keep students safe near schools.", "Crossing guards only work during summer vacation.", "Students should cross busy streets before cars stop.", "Reflective vests are worn only at night."],
            0,
            ("Key detail: Crossing guards wear bright reflective vests and hold stop signs.", True),
            ("Key detail: Crossing guards signal students to run before traffic stops.", False),
            ["reflective vests", "stop signs", "intersections", "safe"],
            "Crossing guards work at busy ______________ to keep students ______________.", "intersections",
            "They wear ______________ and hold ______________ to halt traffic.", "reflective vests",
            "Identify the main idea and two key details from the passage.",
            "Main Idea: ... Two key details are...",
            "1 pt: Main idea (crossing guards protect students) + 2 details (bright vests/stop signs, halt traffic before signaling)."
        ),
        (
            "Why Trees Cool City Neighborhoods",
            "Planting shade trees along city sidewalks does far more than make streets look pretty. Wide leafy canopies block scorching sunlight from heating up dark asphalt roads and parked cars. Trees also release cool water vapor through their leaves, lowering summer neighborhood temperatures by several degrees.",
            "Which statement best gives the main idea?",
            ["City shade trees naturally lower summer temperatures by blocking sun and releasing cool moisture.", "Dark asphalt roads stay cooler than shady parks.", "City trees only grow in backyards.", "Leaves trap extra heat on sidewalks."],
            0,
            ("Key detail: Tree canopies shade dark asphalt from direct sunlight.", True),
            ("Key detail: Trees make summer city streets several degrees hotter.", False),
            ["canopies", "asphalt", "water vapor", "several degrees"],
            "Wide leafy ______________ block sunlight from heating dark ______________.", "canopies",
            "Trees release cool ______________ that lowers temperatures by ______________.", "water vapor",
            "State the main idea and explain two ways trees cool down city streets.",
            "The main idea is... Trees cool streets by... and by...",
            "1 pt: Main idea (trees cool city neighborhoods) + 2 details (shading asphalt/cars, releasing cool water vapor)."
        ),
        (
            "How Beavers Build Pond Homes",
            "Beavers are skilled animal builders that reshape streams into calm ponds. Using strong orange front teeth, they chew down saplings and stack branches, rocks, and mud into sturdy dams. Inside the deep pond behind the dam, beavers build a dome-shaped lodge with underwater entrances that keep wolves and bears out.",
            "What is the main idea of this passage?",
            ["Beavers build dams and underwater-entry lodges to create safe pond homes.", "Beavers live in high tree branches like squirrels.", "Beavers have weak teeth that cannot chew wood.", "Wolves easily walk through underwater lodge doors."],
            0,
            ("Key detail: Beavers stack branches, rocks, and mud to form dams.", True),
            ("Key detail: Beaver lodges have wide open doors on dry land for bears.", False),
            ["orange front teeth", "dams", "lodge", "underwater"],
            "Beavers chew saplings with strong ______________ to build sturdy ______________.", "orange front teeth",
            "A beaver's dome-shaped ______________ has ______________ entrances for safety.", "lodge",
            "Write the main idea and two key details about how beavers build their homes.",
            "Main Idea: ... Two key details are...",
            "1 pt: Main idea (beavers build safe pond homes) + 2 details (chew saplings/build dams, dome lodge with underwater entrances)."
        ),
        (
            "Why Handwashing Stops Germs",
            "Washing your hands with soap and warm water is one of the simplest ways to stay healthy. Invisible germs collect on fingertips whenever you touch doorknobs, shared keyboards, or playground bars. Scrubbing with soap for at least twenty seconds lifts those germs off your skin and rinses them down the drain before they can make you sick.",
            "What is the main idea of this passage?",
            ["Scrubbing hands with soap for twenty seconds removes everyday germs and helps prevent illness.", "Germs only live on playground bars.", "Rinsing quickly with plain water for two seconds removes all germs.", "Soap makes germs stick tighter to skin."],
            0,
            ("Key detail: Germs collect on fingertips from doorknobs and shared keyboards.", True),
            ("Key detail: You should scrub with soap for at least twenty seconds.", True),
            ["twenty seconds", "doorknobs", "soap", "healthy"],
            "Invisible germs gather on fingertips from ______________ and shared keyboards.", "doorknobs",
            "Scrubbing with ______________ for ______________ lifts germs off your skin.", "soap",
            "State the main idea and two key details that support it.",
            "The main idea is... Two key details are...",
            "1 pt: Main idea (handwashing prevents sickness) + 2 details (germs on everyday surfaces, 20 seconds with soap lifts/rinses germs)."
        ),
        (
            "How Rainbows Form After a Storm",
            "When sunlight breaks through clouds right after a rain shower, you may spot a bright rainbow arching across the sky. Each tiny falling raindrop acts like a miniature glass prism. As white sunlight enters the droplet, it bends and splits into bands of red, orange, yellow, green, blue, and violet light.",
            "What is the main idea of this passage?",
            ["Rainbows form when falling raindrops bend and split white sunlight into bands of color.", "Rainbows only appear during midnight thunderstorms.", "Sunlight is made of only red and blue light.", "Raindrops block sunlight from reaching the sky."],
            0,
            ("Key detail: Each raindrop acts like a tiny glass prism.", True),
            ("Key detail: White sunlight bends and splits into six bands of color.", True),
            ["raindrop", "prism", "white sunlight", "splits"],
            "Every falling ______________ acts like a miniature glass ______________.", "raindrop",
            "When ______________ enters a droplet, it bends and ______________ into colors.", "white sunlight",
            "Explain the main idea and two key details about how a rainbow appears.",
            "Main Idea: ... Two key details are...",
            "1 pt: Main idea (how rainbows form) + 2 details (sunlight + raindrops after storm, raindrops act like prisms splitting white light)."
        ),
    ]
    probes = []
    for title, stim, mcq, opts, ans, tf1, tf2, wb, f1p, f1a, f2p, f2a, oeq, scaf, rub in items:
        probes.append({
            "title": title,
            "directions": "Read the informational passage. Identify the main idea and supporting key details.",
            "stimulus_label": "Informational Text",
            "stimulus": stim,
            "mc": {"q": mcq, "options": opts, "ans": ans},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": wb,
            "fill": [{"prompt": f1p, "ans": f1a}, {"prompt": f2p, "ans": f2a}],
            "open_ended": {"q": oeq, "scaffold": scaf, "rubric": rub},
        })
    return {
        "pack_id": "PM-07",
        "short_title": "Main Idea & Supporting Key Details",
        "tpt_title": "Main Idea & Key Details IEP Progress Monitoring 10 Probes & Answer Key Gr 3-6",
        "domain": "Reading Comprehension",
        "grade_band": "3-6",
        "criteria": "80% accuracy (5/6 pts) across 4 of 5 trials",
        "accommodations": "main idea graphic organizer, highlighted topic sentences, word bank",
        "deidentified_goal": "By ___/___/20___, after reading an instructional-level informational text, _______________ will identify the main idea and at least 2-3 supporting key details with at least 80% accuracy across 4 out of 5 opportunities.",
        "tpt_subjects": ["Reading Strategies", "Special Education"],
        "seo_keywords": "main idea and key details progress monitoring, IEP reading goals grades 3-6, special education comprehension worksheets, RTI MTSS intervention, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm08():
    items = [
        ("Why School Libraries Matter", "Academic Topic: Explain why school libraries are important for students.\nGraphic Organizer Plan:\n• Topic: School libraries help students succeed.\n• Detail 1: Offer free books at every reading level.\n• Detail 2: Provide quiet space and computers for homework.\n• Detail 3: Librarians teach research skills.\n• Closing: Restate why libraries support all learners.", "School libraries are essential because they help every student learn and grow.", "First, libraries offer free books for all reading levels.", "In addition, they provide quiet spaces and computers.", "Finally, librarians teach research skills.", "Overall, school libraries give students the tools they need to succeed."),
        ("Benefits of Daily Recess or Movement Breaks", "Academic Topic: Explain why daily movement breaks help students focus in class.\nGraphic Organizer Plan:\n• Topic: Movement breaks improve classroom learning.\n• Detail 1: Boost blood flow and energy.\n• Detail 2: Help reduce stress and restlessness.\n• Detail 3: Build teamwork during games.\n• Closing: Summarize why movement belongs in every school day.", "Daily movement breaks help students stay focused and ready to learn.", "First, physical activity boosts energy and blood flow.", "Second, short breaks reduce stress and restlessness.", "Also, active games build teamwork among classmates.", "In conclusion, movement breaks make every school day more productive."),
        ("Why Recycling at School Matters", "Academic Topic: Explain how a school recycling program helps the environment.\nGraphic Organizer Plan:\n• Topic: School recycling protects our planet.\n• Detail 1: Keeps paper and plastic out of landfills.\n• Detail 2: Saves trees and energy.\n• Detail 3: Teaches students lifelong green habits.\n• Closing: Restate the positive impact of recycling.", "A school recycling program makes a big difference for our environment.", "First, recycling keeps paper and plastic out of landfills.", "Next, reusing materials saves trees and energy.", "Finally, sorting bins teach students lifelong habits.", "Overall, recycling at school helps build a cleaner future."),
        ("How Study Schedules Help Students", "Academic Topic: Explain why using a weekly study schedule helps students earn better grades.\nGraphic Organizer Plan:\n• Topic: A study schedule keeps students organized.\n• Detail 1: Breaks big projects into small daily steps.\n• Detail 2: Prevents last-minute cramming.\n• Detail 3: Leaves time for rest and hobbies.\n• Closing: Restate why planning ahead pays off.", "Using a weekly study schedule helps students stay organized and succeed.", "First, a schedule breaks big projects into manageable steps.", "Second, planning ahead prevents stressful last-minute cramming.", "In addition, it leaves balanced time for rest and hobbies.", "In short, a clear study plan leads to stronger academic results."),
        ("Importance of Drinking Water", "Academic Topic: Explain why drinking enough water each day keeps the body healthy.\nGraphic Organizer Plan:\n• Topic: Water is vital for health and focus.\n• Detail 1: Keeps the brain alert in class.\n• Detail 2: Helps muscles work during exercise.\n• Detail 3: Regulates body temperature.\n• Closing: Encourage drinking water daily.", "Drinking plenty of water every day is essential for a healthy body.", "First, staying hydrated keeps the brain alert during class.", "Next, water helps muscles work smoothly during sports.", "Also, it regulates body temperature on warm days.", "Therefore, carrying a water bottle is a smart daily habit."),
        ("Why Teamwork Solves Problems Faster", "Academic Topic: Explain why working in a team helps complete class projects well.\nGraphic Organizer Plan:\n• Topic: Teamwork strengthens group projects.\n• Detail 1: Team members share different strengths.\n• Detail 2: Dividing tasks saves time.\n• Detail 3: Partners catch mistakes and spark ideas.\n• Closing: Restate the value of collaboration.", "Working together in a team helps students complete better class projects.", "First, teammates combine different talents and strengths.", "Second, dividing tasks fairly saves time and effort.", "Finally, partners check each other's work and share fresh ideas.", "Overall, collaboration leads to stronger results than working alone."),
        ("How Technology Supports Learning", "Academic Topic: Explain how classroom technology helps students learn new skills.\nGraphic Organizer Plan:\n• Topic: Technology expands learning opportunities.\n• Detail 1: Interactive apps give instant practice feedback.\n• Detail 2: Audio and text tools support diverse learners.\n• Detail 3: Online research connects students to current facts.\n• Closing: Summarize technology's role in school.", "Classroom technology helps students learn faster and more effectively.", "First, interactive apps give immediate feedback during practice.", "Next, audiobooks and speech-to-text support different learning styles.", "In addition, safe online tools provide up-to-date facts for research.", "In conclusion, technology is a powerful tool for student growth."),
        ("Why Reading 20 Minutes Daily Matters", "Academic Topic: Explain why reading for 20 minutes every day improves academic skills.\nGraphic Organizer Plan:\n• Topic: Daily reading builds strong learners.\n• Detail 1: Expands vocabulary naturally.\n• Detail 2: Improves spelling and writing fluency.\n• Detail 3: Builds background knowledge across subjects.\n• Closing: Restate why 20 minutes a day matters.", "Reading for twenty minutes each day strengthens essential school skills.", "First, daily reading introduces new vocabulary in context.", "Second, seeing well-written sentences improves spelling and writing.", "Finally, books build background knowledge for science and history.", "Overall, twenty minutes of reading a day pays off all year."),
        ("How Community Volunteering Helps Everyone", "Academic Topic: Explain why student volunteering benefits both the community and the volunteer.\nGraphic Organizer Plan:\n• Topic: Volunteering creates wins for everyone.\n• Detail 1: Keeps parks, shelters, and neighborhoods clean.\n• Detail 2: Builds empathy and leadership skills.\n• Detail 3: Connects neighbors across generations.\n• Closing: Encourage students to get involved.", "Volunteering in the community benefits both neighborhoods and student helpers.", "First, volunteers keep local parks and food pantries running smoothly.", "Next, helping others builds real-world leadership and empathy.", "Also, service projects connect neighbors of all ages.", "In short, giving back makes the whole community stronger."),
        ("Why Sleep Is Key to School Success", "Academic Topic: Explain why getting enough sleep on school nights helps students succeed.\nGraphic Organizer Plan:\n• Topic: Good sleep powers school success.\n• Detail 1: Strengthens memory for tests.\n• Detail 2: Improves mood and patience.\n• Detail 3: Boosts daytime energy and attention.\n• Closing: Restate why a consistent bedtime matters.", "Getting a full night of sleep on school nights helps students perform their best.", "First, deep sleep strengthens memory for quizzes and tests.", "Second, rested students have steadier moods and patience.", "Finally, good sleep boosts energy and classroom focus.", "Therefore, keeping a regular bedtime is a key to school success."),
    ]
    probes = []
    for title, plan, topic_s, d1, d2, d3, close_s in items:
        probes.append({
            "title": title,
            "directions": "Review the graphic organizer plan. Complete Parts A–C on paragraph structure, then write your 5-sentence paragraph in Part D.",
            "stimulus_label": "Writing Prompt & Graphic Organizer",
            "stimulus": plan,
            "mc": {
                "q": "Which sentence would work BEST as the topic sentence for this 5-sentence paragraph?",
                "options": [
                    topic_s,
                    "In conclusion, that is all I have to say about this.",
                    "For example, Detail 2 is my favorite part.",
                    "Yesterday I went to the store after school."
                ],
                "ans": 0,
            },
            "tf": [
                {"stmt": "A complete 5-sentence academic paragraph includes 1 topic sentence, 3 supporting details, and 1 closing sentence.", "ans": True},
                {"stmt": "A closing sentence should introduce a completely unrelated new topic.", "ans": False},
            ],
            "word_bank": ["First,", "In addition,", "Finally,", "In conclusion,"],
            "fill": [
                {"prompt": "A strong transition to start your first supporting detail sentence is ______________.", "ans": "First,"},
                {"prompt": "A strong transition to start your final concluding sentence is ______________.", "ans": "In conclusion,"},
            ],
            "open_ended": {
                "q": "Write a complete 5-sentence academic paragraph on the topic above using the graphic organizer (1 topic sentence + 3 detail sentences + 1 closing sentence).",
                "scaffold": "Topic: ... First, ... Next, ... Finally, ... Overall, ...",
                "rubric": f"1 pt: 5 complete sentences matching plan (Topic + 3 details + Closing). Model: {topic_s} {d1} {d2} {d3} {close_s}",
            },
        })
    return {
        "pack_id": "PM-08",
        "short_title": "5-Sentence Academic Paragraph Writing",
        "tpt_title": "5-Sentence Paragraph Writing IEP Progress Monitoring 10 Probes Gr 3-8",
        "domain": "Writing",
        "grade_band": "3-8",
        "criteria": "80% accuracy (5/6 pts) on rubric across 4 of 5 trials",
        "accommodations": "graphic organizer, sentence starters, transition word bank",
        "deidentified_goal": "By ___/___/20___, given sentence starters and a graphic organizer, _______________ will write a clear, coherent 5-sentence academic paragraph including a topic sentence, 3 supporting detail sentences, and a concluding sentence with at least 80% accuracy on a writing rubric.",
        "tpt_subjects": ["Writing", "Special Education"],
        "seo_keywords": "5 sentence paragraph progress monitoring, IEP writing goals grades 3-8, special education paragraph writing, graphic organizer sentence starters, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm09():
    items = [
        (
            "Editing: Field Trip to the Aquarium",
            "Draft Paragraph (contains 5 errors):\nlast friday our class visited the downtown aquarium. We saw giant sea turtles jellyfish, and glowing stingrays? My favorite part was watching the trainers feed the penguins their lunch! Everybody learned alot about ocean habitats.",
            "Which sentence fixes the capitalization and punctuation errors in sentence 1?",
            ["Last Friday, our class visited the downtown aquarium.", "last Friday our class visited the Downtown aquarium?", "Last friday, our class visited the downtown aquarium!", "last friday, Our class visited the downtown aquarium."],
            0,
            ("The word 'alot' should be spelled as two separate words: 'a lot'.", True),
            ("Sentence 2 should end with a question mark because it is a statement.", False),
            ["Last Friday", "turtles, jellyfish,", "a lot", "period (.)"],
            "Sentence 2 needs a comma between items in a list: sea ______________, and glowing stingrays.", "turtles, jellyfish,",
            "The misspelled word 'alot' should be corrected to ______________.", "a lot",
            "Rewrite the entire draft paragraph cleanly with all 5 errors fixed (capitalization, comma, end punctuation, spelling).",
            "Editing Checklist: [ ] Capitals  [ ] Commas  [ ] End marks  [ ] Spelling",
            "1 pt: Corrects >=4 of 5 errors: 'Last Friday, our class visited the downtown aquarium. We saw giant sea turtles, jellyfish, and glowing stingrays. My favorite part was watching the trainers feed the penguins their lunch! Everybody learned a lot about ocean habitats.'"
        ),
        (
            "Editing: Planting the School Garden",
            "Draft Paragraph (contains 5 errors):\non monday morning, students gathered behind the gym to plant vegetables. Each team dug holes, planted seeds and watered the soil. Their excited to watch the carrots grow! ms. rivera thanked everyone for working so hard",
            "Which correction fixes the homophone error in sentence 3?",
            ["Change 'Their' to 'They're'.", "Change 'Their' to 'There'.", "Change 'watch' to 'watched'.", "Change 'carrots' to 'carots'."],
            0,
            ("Proper nouns like 'Ms. Rivera' must begin with capital letters.", True),
            ("Sentence 4 already has the correct ending punctuation mark.", False),
            ["On Monday", "They're", "Ms. Rivera", "hard."],
            "The opening words 'on monday' must be capitalized as ______________.", "On Monday",
            "The teacher's name should be capitalized as ______________.", "Ms. Rivera",
            "Rewrite the draft paragraph cleanly with all capitalization, punctuation, and homophone errors fixed.",
            "Editing Checklist: [ ] Capitals  [ ] Homophones  [ ] Commas  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'On Monday morning, students gathered behind the gym to plant vegetables. Each team dug holes, planted seeds, and watered the soil. They're excited to watch the carrots grow! Ms. Rivera thanked everyone for working so hard.'"
        ),
        (
            "Editing: The Robotics Club",
            "Draft Paragraph (contains 5 errors):\nthe robotics club meets every tuesday in room 12. Students build small cars that can follow a black line? Last week our team tested our sensors three times. We was proud when the robot crossed the finish line",
            "Which edit fixes the subject-verb agreement error in sentence 4?",
            ["Change 'We was proud' to 'We were proud'.", "Change 'We was proud' to 'We is proud'.", "Change 'crossed' to 'crossing'.", "Change 'robot' to 'robots'."],
            0,
            ("'Tuesday' is a day of the week and must be capitalized.", True),
            ("Sentence 2 is a question, so the question mark is correct.", False),
            ["The", "Tuesday", "were", "line."],
            "Change the incorrect verb 'was' in sentence 4 to ______________.", "were",
            "The day of the week in sentence 1 should be capitalized as ______________.", "Tuesday",
            "Rewrite the paragraph accurately with all 5 grammar, capitalization, and punctuation errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Verb agreement  [ ] End punctuation",
            "1 pt: Corrects >=4 of 5 errors: 'The robotics club meets every Tuesday in Room 12. Students build small cars that can follow a black line. Last week, our team tested our sensors three times. We were proud when the robot crossed the finish line.'"
        ),
        (
            "Editing: A Rainy Soccer Match",
            "Draft Paragraph (contains 5 errors):\nyesterday afternoon, dark clouds rolled over oak park. Our soccer team played even though the grass was very slipry. The referee blowed the whistle at halftime! Both teams cheered and shared orange slices",
            "Which edit fixes the irregular past-tense verb error in sentence 3?",
            ["Change 'blowed' to 'blew'.", "Change 'blowed' to 'blowing'.", "Change 'whistle' to 'whistles'.", "Change 'referee' to 'referees'."],
            0,
            ("'Oak Park' is the name of a specific place and should be capitalized.", True),
            ("The spelling 'slipry' is correct in standard English.", False),
            ["Yesterday", "Oak Park", "slippery", "blew"],
            "Correct the spelling of 'slipry' to ______________.", "slippery",
            "Correct the irregular verb 'blowed' to ______________.", "blew",
            "Rewrite the paragraph with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Spelling  [ ] Past-tense verbs  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'Yesterday afternoon, dark clouds rolled over Oak Park. Our soccer team played even though the grass was very slippery. The referee blew the whistle at halftime! Both teams cheered and shared orange slices.'"
        ),
        (
            "Editing: Visiting the Public Library",
            "Draft Paragraph (contains 5 errors):\nevery saturday, marcus walks two blocks to the public library. He checks out mystery novels science magazines, and comic books. Marcus always reads quiet at the back table. Before leaving, he thanks the librarian for her help",
            "Which edit fixes the adverb error in sentence 3?",
            ["Change 'reads quiet' to 'reads quietly'.", "Change 'reads quiet' to 'read quiet'.", "Change 'back table' to 'back tables'.", "Change 'always' to 'allways'."],
            0,
            ("The name 'Marcus' and the day 'Saturday' both need capital letters.", True),
            ("Sentence 4 does not need a period at the end.", False),
            ["Every Saturday", "Marcus", "novels,", "quietly"],
            "Add a comma in the list: mystery ______________, science magazines, and comic books.", "novels,",
            "Change the adjective 'quiet' to the adverb ______________.", "quietly",
            "Rewrite the paragraph cleanly with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Commas  [ ] Adverbs  [ ] End punctuation",
            "1 pt: Corrects >=4 of 5 errors: 'Every Saturday, Marcus walks two blocks to the public library. He checks out mystery novels, science magazines, and comic books. Marcus always reads quietly at the back table. Before leaving, he thanks the librarian for her help.'"
        ),
        (
            "Editing: Baking Banana Bread",
            "Draft Paragraph (contains 5 errors):\non sunday, my sister and me baked warm banana bread. First, we mashed three ripe bananas in a large bowl? Next, we stirred in flour, sugar, and cinamon. The kitchen smelled amazing when the loaf came out of the oven",
            "Which correction fixes the pronoun error in sentence 1?",
            ["Change 'my sister and me' to 'my sister and I'.", "Change 'my sister and me' to 'me and my sister'.", "Change 'baked' to 'bakes'.", "Change 'warm' to 'warmly'."],
            0,
            ("The spice 'cinamon' is misspelled and needs a double 'n': 'cinnamon'.", True),
            ("Sentence 2 asks a question, so the question mark is correct.", False),
            ["On Sunday", "I", "cinnamon", "oven."],
            "Fix the subject pronoun: my sister and ______________ baked warm banana bread.", "I",
            "Fix the spelling of 'cinamon' to ______________.", "cinnamon",
            "Rewrite the draft paragraph cleanly with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Pronouns  [ ] Spelling  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'On Sunday, my sister and I baked warm banana bread. First, we mashed three ripe bananas in a large bowl. Next, we stirred in flour, sugar, and cinnamon. The kitchen smelled amazing when the loaf came out of the oven.'"
        ),
        (
            "Editing: The Science Fair Poster",
            "Draft Paragraph (contains 5 errors):\nduring science class, elena designed a colorful poster about solar power. She glued neat charts, clear photos and bold headings onto the board. Her teacher said the project looked very neatest! Elena practiced her speech twice before the judges arrived",
            "Which edit fixes the adjective error in sentence 3?",
            ["Change 'very neatest' to 'very neat'.", "Change 'very neatest' to 'more neatest'.", "Change 'looked' to 'looking'.", "Change 'project' to 'projects'."],
            0,
            ("Both 'During' and 'Elena' must start with capital letters.", True),
            ("Sentence 4 ends with a period.", False),
            ["During", "Elena", "photos,", "very neat"],
            "Fix the superlative error 'very neatest' to ______________.", "very neat",
            "Add a missing comma in sentence 2: neat charts, clear ______________ and bold headings.", "photos,",
            "Rewrite the paragraph with all 5 errors fixed cleanly.",
            "Editing Checklist: [ ] Capitals  [ ] Commas  [ ] Adjectives  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'During science class, Elena designed a colorful poster about solar power. She glued neat charts, clear photos, and bold headings onto the board. Her teacher said the project looked very neat! Elena practiced her speech twice before the judges arrived.'"
        ),
        (
            "Editing: Hiking Cedar Trail",
            "Draft Paragraph (contains 5 errors):\nin july, our family hiked three miles up cedar trail. We packed plenty of water, trail mix, and sunscreen. A bright blue jay landed on a pine branch right next to we! At the summit, we took a photo of the wide valley",
            "Which correction fixes the pronoun error in sentence 3?",
            ["Change 'next to we' to 'next to us'.", "Change 'next to we' to 'next to they'.", "Change 'landed' to 'landing'.", "Change 'pine' to 'pines'."],
            0,
            ("The month 'July' and trail name 'Cedar Trail' must be capitalized.", True),
            ("Sentence 4 has correct ending punctuation.", False),
            ["In July", "Cedar Trail", "us", "valley."],
            "Capitalize the proper noun for the trail: ______________.", "Cedar Trail",
            "Replace 'next to we' with 'next to ______________'.", "us",
            "Rewrite the draft paragraph cleanly with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Pronouns  [ ] End punctuation",
            "1 pt: Corrects >=4 of 5 errors: 'In July, our family hiked three miles up Cedar Trail. We packed plenty of water, trail mix, and sunscreen. A bright blue jay landed on a pine branch right next to us! At the summit, we took a photo of the wide valley.'"
        ),
        (
            "Editing: Adopting a Rescue Dog",
            "Draft Paragraph (contains 5 errors):\nlast month, our neighbors adopted a friendly golden retriever named max. Max loves chasing tennis balls across the yard. He doesnt chew on furniture because he has plenty of toys! Everyone on our street enjoys pettting him",
            "Which edit fixes the contraction error in sentence 3?",
            ["Change 'doesnt' to 'doesn't'.", "Change 'doesnt' to 'dont'.", "Change 'chew' to 'chewed'.", "Change 'toys' to 'toyes'."],
            0,
            ("The pet's name 'Max' should be capitalized.", True),
            ("The word 'pettting' is spelled correctly with three t's.", False),
            ["Last month", "Max", "doesn't", "petting"],
            "Add the missing apostrophe in 'doesnt': ______________.", "doesn't",
            "Correct the spelling of 'pettting' to ______________.", "petting",
            "Rewrite the entire paragraph cleanly with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Apostrophes  [ ] Spelling  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'Last month, our neighbors adopted a friendly golden retriever named Max. Max loves chasing tennis balls across the yard. He doesn't chew on furniture because he has plenty of toys! Everyone on our street enjoys petting him.'"
        ),
        (
            "Editing: The Winter Band Concert",
            "Draft Paragraph (contains 5 errors):\non thursday night, the middle school band performed in the auditorium. The trumpets flutes, and drums played together smoothly. Parents clapped loud after the final song! We was so glad our weeks of practice paid off",
            "Which edit fixes the subject-verb agreement error in sentence 4?",
            ["Change 'We was' to 'We were'.", "Change 'We was' to 'We am'.", "Change 'paid' to 'payed'.", "Change 'weeks' to 'week'."],
            0,
            ("Sentence 3 should use the adverb 'loudly' instead of 'loud'.", True),
            ("The word 'thursday' does not need a capital letter.", False),
            ["On Thursday", "trumpets,", "loudly", "were"],
            "Add a missing comma in sentence 2: The ______________ flutes, and drums.", "trumpets,",
            "Change 'clapped loud' to 'clapped ______________'.", "loudly",
            "Rewrite the draft paragraph cleanly with all 5 errors corrected.",
            "Editing Checklist: [ ] Capitals  [ ] Commas  [ ] Adverbs/Verbs  [ ] End marks",
            "1 pt: Corrects >=4 of 5 errors: 'On Thursday night, the middle school band performed in the auditorium. The trumpets, flutes, and drums played together smoothly. Parents clapped loudly after the final song! We were so glad our weeks of practice paid off.'"
        ),
    ]
    probes = []
    for title, stim, mcq, opts, ans, tf1, tf2, wb, f1p, f1a, f2p, f2a, oeq, scaf, rub in items:
        probes.append({
            "title": title,
            "directions": "Read the draft paragraph carefully. Use the editing checklist to fix grammar, capitalization, punctuation, and spelling.",
            "stimulus_label": "Draft Paragraph to Revise & Edit",
            "stimulus": stim,
            "mc": {"q": mcq, "options": opts, "ans": ans},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": wb,
            "fill": [{"prompt": f1p, "ans": f1a}, {"prompt": f2p, "ans": f2a}],
            "open_ended": {"q": oeq, "scaffold": scaf, "rubric": rub},
        })
    return {
        "pack_id": "PM-09",
        "short_title": "Revising & Editing Writing Mechanics",
        "tpt_title": "Revising & Editing Mechanics IEP Progress Monitoring 10 Probes Gr 4-9",
        "domain": "Writing / Mechanics",
        "grade_band": "4-9",
        "criteria": "80%+ error correction (<=3 errors remaining) across 4 of 5 trials",
        "accommodations": "editing checklist, color-coded COPS reminders, word bank",
        "deidentified_goal": "By ___/___/20___, when given a draft paragraph and an editing checklist, _______________ will revise and edit writing by applying correct grammar, capitalization, punctuation, and spelling, correcting at least 80% of errors and producing a final draft with no more than 3 errors.",
        "tpt_subjects": ["Grammar", "Special Education"],
        "seo_keywords": "revising and editing progress monitoring, IEP writing mechanics goals, grammar capitalization punctuation spelling worksheets, grades 4-9 special education, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm10():
    items = [
        ("Library Book Checkout", "Visual Organizer: [Start: 48 books]  -->  [Action: 19 books checked out]  -->  [Find: Books left]\nWord Problem: A classroom shelf holds 48 mystery books. During reading time, students check out 19 books. How many mystery books remain on the shelf?", "Subtraction (-)", "48 - 19 = 29", "29", "Adding 48 + 19 would find the number of books remaining.", False, "The keyword 'remain' signals subtraction.", True),
        ("Sticker Packs for Art", "Visual Organizer: [Groups: 6 packs]  -->  [Each group: 8 stickers]  -->  [Find: Total stickers]\nWord Problem: Ms. Lee buys 6 packs of star stickers for her class. Each pack has 8 stickers inside. How many stickers does Ms. Lee have in total?", "Multiplication (x)", "6 x 8 = 48", "48", "You should multiply 6 x 8 because there are equal groups of 8.", True, "Subtracting 8 - 6 gives the total number of stickers.", False),
        ("Sharing Apples Equally", "Visual Organizer: [Total: 36 apples]  -->  [Action: Shared equally among 4 tables]  -->  [Find: Apples per table]\nWord Problem: The cafeteria has 36 red apples to share equally among 4 lunch tables. How many apples will each table get?", "Division (/)", "36 / 4 = 9", "9", "The phrase 'share equally' signals division.", True, "Each table will receive 32 apples.", False),
        ("Collecting Canned Food", "Visual Organizer: [Week 1: 34 cans]  -->  [Week 2: 27 more cans]  -->  [Find: Combined total]\nWord Problem: Third graders collected 34 cans of soup in Week 1 and 27 more cans in Week 2. How many cans did they collect altogether?", "Addition (+)", "34 + 27 = 61", "61", "The keyword 'altogether' signals addition.", True, "The class collected fewer than 34 cans in total.", False),
        ("Baking Muffin Trays", "Visual Organizer: [Groups: 5 trays]  -->  [Each tray: 12 muffins]  -->  [Find: Total muffins]\nWord Problem: A baker puts 5 trays of blueberry muffins in the oven. Each tray holds 12 muffins. How many muffins is the baker making in all?", "Multiplication (x)", "5 x 12 = 60", "60", "Multiplying 5 x 12 finds the total number of muffins.", True, "Dividing 12 by 5 gives the total number of muffins.", False),
        ("Saving for a Skateboard", "Visual Organizer: [Goal: $75]  -->  [Saved so far: $48]  -->  [Find: How much more needed]\nWord Problem: Leo wants to buy a skateboard that costs $75. He has already saved $48. How much more money does Leo need to save?", "Subtraction (-)", "75 - 48 = 27", "$27", "Subtracting 75 - 48 tells how much more money Leo needs.", True, "Leo needs to save $123 more.", False),
        ("Packing Pencils into Boxes", "Visual Organizer: [Total: 54 pencils]  -->  [Each box: 6 pencils]  -->  [Find: Number of boxes]\nWord Problem: A teacher has 54 sharpened pencils and puts 6 pencils into each supply box. How many supply boxes can she fill?", "Division (/)", "54 / 6 = 9", "9", "Dividing 54 by 6 finds how many equal boxes of 6 can be filled.", True, "She can fill 60 supply boxes.", False),
        ("Miles Hiked on Saturday & Sunday", "Visual Organizer: [Saturday: 14 miles]  -->  [Sunday: 18 miles]  -->  [Find: Total miles]\nWord Problem: A biking club rode 14 miles on Saturday and 18 miles on Sunday. How many miles did the club ride in total over the weekend?", "Addition (+)", "14 + 18 = 32", "32", "Adding 14 + 18 gives the total weekend miles.", True, "The club rode 4 miles in total.", False),
        ("Tickets Left for the Play", "Visual Organizer: [Start: 90 tickets]  -->  [Sold: 63 tickets]  -->  [Find: Tickets left]\nWord Problem: The school theater had 90 tickets for Friday's play. By Thursday afternoon, 63 tickets were sold. How many tickets are still available?", "Subtraction (-)", "90 - 63 = 27", "27", "The phrase 'still available' signals subtraction from the starting total.", True, "There are 153 tickets still available.", False),
        ("Rows of Chairs in the Gym", "Visual Organizer: [Groups: 7 rows]  -->  [Each row: 9 chairs]  -->  [Find: Total chairs]\nWord Problem: Helpers set up 7 equal rows of chairs in the gym for an assembly. Each row has 9 chairs. How many chairs did they set up altogether?", "Multiplication (x)", "7 x 9 = 63", "63", "Because there are 7 equal rows of 9, multiplication is the right operation.", True, "Adding 7 + 9 gives the total number of chairs.", False),
    ]
    ops_all = ["Addition (+)", "Subtraction (-)", "Multiplication (x)", "Division (/)"]
    probes = []
    for title, stim, op, eq, ans_val, tf1_s, tf1_a, tf2_s, tf2_a in items:
        ans_idx = ops_all.index(op)
        probes.append({
            "title": title,
            "directions": "Use the visual organizer to choose the correct operation, write the equation, and solve the word problem.",
            "stimulus_label": "Visual Organizer & Word Problem",
            "stimulus": stim,
            "mc": {"q": "Which operation should you use to solve this word problem?", "options": ops_all, "ans": ans_idx},
            "tf": [{"stmt": tf1_s, "ans": tf1_a}, {"stmt": tf2_s, "ans": tf2_a}],
            "word_bank": ["Addition (+)", "Subtraction (-)", "Multiplication (x)", "Division (/)"],
            "fill": [
                {"prompt": "Write the matching equation for this problem: __________________________.", "ans": eq},
                {"prompt": "Final numerical answer with label/unit: __________________________.", "ans": ans_val},
            ],
            "open_ended": {
                "q": "Explain in 1-2 sentences WHY you chose that operation and show how you checked your answer.",
                "scaffold": "I chose... because the problem says... I checked my answer by...",
                "rubric": f"1 pt: Correctly justifies {op} using problem context and confirms answer {ans_val} (equation: {eq}).",
            },
        })
    return {
        "pack_id": "PM-10",
        "short_title": "Word Problem Operation Selection",
        "tpt_title": "Word Problem Operations IEP Progress Monitoring 10 Probes & Key Gr 2-5",
        "domain": "Math",
        "grade_band": "2-5",
        "criteria": "80% accuracy (5/6 pts, <=2 prompts) in 4 of 5 opportunities",
        "accommodations": "visual organizer, operation keyword chart, number line or calculator as specified",
        "deidentified_goal": "By ___/___/20___, given a visual organizer and a math word problem, _______________ will select the correct operation (+, -, x, /), write the matching equation, and solve the problem with at least 80% accuracy and no more than 2 prompts in 4 out of 5 opportunities.",
        "tpt_subjects": ["Word Problems", "Special Education"],
        "seo_keywords": "word problem operation selection progress monitoring, IEP math goals grades 2-5, addition subtraction multiplication division word problems, special education RTI MTSS, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def get_part2_packs():
    return [_build_pm06(), _build_pm07(), _build_pm08(), _build_pm09(), _build_pm10()]
