"""
Wave 1 IEP Progress Monitoring Packs: Part 3 (PM-11 to PM-15)
Math (Multi-Quantity Word Problems, Multi-Step Integers, Fractions, Number Sequencing/Skip-Counting) & SEL (Resisting Negative Peer Pressure)
10 distinct probes each = 50 probes. Every probe has MC, T/F, Fill-in-the-Blank, and Open-Ended + Complete Answer Key.
"""

def _build_pm11():
    items = [
        ("Part-Time Cafe Shift", "Alex works 15 hours per week at a cafe, earns $240 in weekly wages, and rings up $1,800 in customer sales.\nQuestion: What is Alex's hourly wage?", "Divide weekly wages ($240) by hours worked (15).", ["Divide weekly wages ($240) by hours worked (15).", "Multiply weekly wages ($240) by customer sales ($1,800).", "Add 15 + 240 + 1,800.", "Divide customer sales ($1,800) by weekly wages ($240)."], ("Customer sales ($1,800) is extra information not needed to find the hourly wage.", True), ("Alex earns $20 per hour.", False), "240 / 15", "$16 per hour", "Show your calculation and explain which given quantity you did NOT need and why.", "240 / 15 = $16/hr; $1,800 in customer sales is not needed to find hourly pay."),
        ("Tutoring Earnings & Supplies", "Jordan tutors 4 students for 2 hours each at $18 per hour and spends $14 on new notebooks.\nQuestion: How much money does Jordan have left after buying the notebooks?", "Find total tutoring hours (4 x 2), multiply by $18, then subtract $14.", ["Find total tutoring hours (4 x 2), multiply by $18, then subtract $14.", "Add 4 + 2 + 18 + 14.", "Divide $18 by 2 and add $14.", "Multiply 4 x $14 and subtract $18."], ("Jordan tutors for 8 hours in total.", True), ("Jordan earns $144 before buying notebooks, leaving $130 after supplies.", True), "8 hours", "$130", "Write out both steps of your calculation to show how you found the remaining amount.", "Step 1: 4 x 2 = 8 hrs; 8 x $18 = $144. Step 2: $144 - $14 = $130."),
        ("Fundraiser T-Shirt Profit", "The school band buys 30 T-shirts for $7 each, sells all 30 shirts for $15 each, and pays a $40 table rental fee.\nQuestion: What is the band's net profit?", "Find total sales (30 x $15), then subtract shirt costs (30 x $7) and the $40 fee.", ["Find total sales (30 x $15), then subtract shirt costs (30 x $7) and the $40 fee.", "Multiply 30 x $40.", "Add $15 + $7 + $40.", "Divide 30 by $7."], ("Total sales from 30 shirts at $15 each equals $450.", True), ("The band's total expenses (shirts + fee) are $100.", False), "$450", "$200", "Show your step-by-step work for total sales, total costs, and final profit.", "Sales: 30x15=$450; Costs: 30x7=$210 + $40 = $250; Profit: $450 - $250 = $200."),
        ("Delivery Driver Fuel Budget", "A driver travels 180 miles in 3 hours using 6 gallons of gas that cost $4 per gallon.\nQuestion: What is the total fuel cost for the trip?", "Multiply 6 gallons by $4 per gallon.", ["Multiply 6 gallons by $4 per gallon.", "Divide 180 miles by 3 hours.", "Multiply 180 miles by $4.", "Add 180 + 3 + 6 + 4."], ("The 3 hours of driving time is extra information for finding total fuel cost.", True), ("The driver's average speed is 60 miles per hour.", True), "6 x $4", "$24", "Explain which quantities you used to find fuel cost and how you would also find average speed.", "Fuel cost: 6 x $4 = $24. Average speed: 180 / 3 = 60 mph."),
        ("Bakery Cupcake Order", "A bakery receives an order for 4 boxes of 12 cupcakes at $3 per cupcake plus a $10 delivery fee.\nQuestion: What is the total bill for the order?", "Find total cupcakes (4 x 12), multiply by $3, and add $10.", ["Find total cupcakes (4 x 12), multiply by $3, and add $10.", "Multiply 4 x $10 and add 12.", "Divide 12 by 4 and multiply by $3.", "Subtract $10 from 48."], ("There are 48 cupcakes in the order.", True), ("The cupcakes alone cost $144 before delivery.", True), "48 cupcakes", "$154", "Show every step you used to find the total bill.", "4 x 12 = 48 cupcakes; 48 x $3 = $144; $144 + $10 = $154."),
        ("Movie Night Group Budget", "Five friends buy movie tickets for $11 each, share 2 large popcorns at $8 each, and split the total bill equally.\nQuestion: How much does each friend pay?", "Find total tickets (5 x $11) plus popcorn (2 x $8), then divide by 5.", ["Find total tickets (5 x $11) plus popcorn (2 x $8), then divide by 5.", "Multiply $11 x $8 and divide by 2.", "Add 5 + 11 + 2 + 8.", "Subtract $16 from $55."], ("The 5 movie tickets cost $55 in total.", True), ("Each friend pays $14.20 when the $71 total is split 5 ways.", True), "$71", "$14.20", "Show your work for the combined bill and each person's equal share.", "Tickets: 5x11=$55; Popcorn: 2x8=$16; Total=$71; $71 / 5 = $14.20 each."),
        ("Lawn Mowing Weekend", "Sam mows 6 lawns on Saturday for $25 each, spends $18 on fuel, and works 9 hours total.\nQuestion: How much money does Sam keep after fuel costs?", "Multiply 6 x $25, then subtract $18.", ["Multiply 6 x $25, then subtract $18.", "Divide $25 by 9 hours.", "Add 6 + 25 + 18 + 9.", "Multiply 9 x $18."], ("Sam earns $150 before paying for fuel.", True), ("The 9 hours worked is needed to find the money left after fuel.", False), "$150", "$132", "Show your calculation and explain why one quantity was not needed.", "6 x $25 = $150; $150 - $18 = $132. Hours (9) is not needed for net dollars left."),
        ("School Book Fair Inventory", "A book fair starts with 120 paperback books, sells 45 on Monday and 38 on Tuesday, and sells each book for $6.\nQuestion: How much money did the book fair collect across both days?", "Add books sold (45 + 38), then multiply by $6.", ["Add books sold (45 + 38), then multiply by $6.", "Multiply 120 x $6.", "Subtract 38 from 45 and multiply by $6.", "Divide 120 by 6."], ("A total of 83 books were sold on Monday and Tuesday.", True), ("All 120 books were sold by Tuesday night.", False), "83 books", "$498", "Show how you found total books sold and total money collected.", "45 + 38 = 83 books; 83 x $6 = $498."),
        ("Grocery Bulk Savings", "A store sells 3 packs of 12 water bottles for $18 total while single bottles cost $1 each.\nQuestion: How much do you save by buying the 3 packs instead of 36 single bottles?", "Find single-bottle cost (36 x $1) and subtract the bulk price ($18).", ["Find single-bottle cost (36 x $1) and subtract the bulk price ($18).", "Multiply 3 x $18.", "Divide 18 by 3 and add 12.", "Add 3 + 12 + 18."], ("Three packs of 12 contain 36 water bottles.", True), ("Buying in bulk saves $18 compared to buying single bottles.", True), "36 bottles", "$18", "Show both totals and explain how you found the savings.", "3 x 12 = 36 bottles; 36 x $1 = $36; $36 - $18 = $18 saved."),
        ("Art Class Clay Budget", "Ms. Patel has a $120 art budget. She buys 8 bags of clay at $9 each and 4 tool kits at $6 each.\nQuestion: How much money remains in the art budget?", "Find clay cost (8 x $9) + tool cost (4 x $6), then subtract from $120.", ["Find clay cost (8 x $9) + tool cost (4 x $6), then subtract from $120.", "Add $120 + $72 + $24.", "Multiply 8 x 4 x $6.", "Divide $120 by 8."], ("Eight bags of clay at $9 each cost $72.", True), ("Ms. Patel spends $96 in total and has $24 left.", True), "$96", "$24", "Write out each intermediate calculation and the final remaining budget.", "Clay: 8x9=$72; Tools: 4x6=$24; Total spent=$96; Remaining: $120-$96=$24."),
    ]
    probes = []
    for title, stim, _, opts, tf1, tf2, f1a, f2a, oeq, rub in items:
        probes.append({
            "title": title,
            "directions": "Analyze all three quantities in the real-world problem. Identify the needed intermediate step and solve accurately.",
            "stimulus_label": "Multi-Quantity Real-World Problem",
            "stimulus": stim,
            "mc": {"q": "Which calculation plan correctly answers the question?", "options": opts, "ans": 0},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": ["Multiply", "Divide", "Add", "Subtract", "Extra Information"],
            "fill": [
                {"prompt": "Intermediate step or value needed first: __________________________.", "ans": f1a},
                {"prompt": "Final answer (with label/unit): __________________________.", "ans": f2a},
            ],
            "open_ended": {"q": oeq, "scaffold": "Step 1: ... Step 2: ... Final Answer: ...", "rubric": f"1 pt: {rub}"},
        })
    return {
        "pack_id": "PM-11",
        "short_title": "Multi-Quantity Real-World Word Problems",
        "tpt_title": "Multi-Quantity Word Problems IEP Progress Monitoring 10 Probes Gr 6-10",
        "domain": "Math",
        "grade_band": "6-10",
        "criteria": "80% accuracy (5/6 pts) across 3 of 4 assessments",
        "accommodations": "calculator, step-by-step problem organizer, highlighted target question",
        "deidentified_goal": "By ___/___/20___, given a real-world word problem involving at least three quantities (e.g., hourly wage, hours worked, sales/expenses) and a question requiring an intermediate calculation, _______________ will identify the required operations and solve accurately with at least 80% accuracy.",
        "tpt_subjects": ["Word Problems", "Special Education"],
        "seo_keywords": "multi-quantity word problems progress monitoring, multi-step real world math IEP goals, grades 6-10 special education math, wages rates budgets worksheets, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm12():
    items = [
        ("Mountain Temperature Drop", "Number Line Model: -10  -8  -6  -4  -2  [0]  +2  +4  +6  +8  +10\nProblem: At noon, a mountain peak is 4°F. By midnight, the temperature drops 11 degrees, then rises 3 degrees at sunrise. What is the temperature at sunrise?", "-4°F", ["-4°F", "+4°F", "-10°F", "+18°F"], ("Dropping 11 degrees from +4°F brings the temperature to -7°F.", True), ("Rising 3 degrees from -7°F moves left on the number line.", False), "4 - 11 + 3", "-4°F", "Explain how you moved on the number line to go from +4°F to the final sunrise temperature.", "Start at +4, move left 11 to -7, move right 3 to -4°F."),
        ("Submarine Depth Changes", "Visual Model: Sea Level = 0 ft  |  Below Sea Level = Negative (-)\nProblem: A research submarine dives to -60 feet, descends another 25 feet, and then rises 40 feet. What is the submarine's new depth?", "-45 feet", ["-45 feet", "-125 feet", "+45 feet", "-85 feet"], ("Descending 25 feet from -60 feet puts the submarine at -85 feet.", True), ("Rising 40 feet is represented by adding +40.", True), "-60 - 25 + 40", "-45 feet", "Write the equation and explain why the final depth is still negative.", "-60 - 25 + 40 = -45 ft; still 45 feet below sea level (0)."),
        ("Bank Account Transactions", "Visual Model: Deposit = (+)  |  Withdrawal = (-)\nProblem: A checking account has -$15 (overdrawn). The owner deposits $50 and then pays a $22 phone bill. What is the new balance?", "+$13", ["+$13", "-$13", "+$43", "-$37"], ("Depositing $50 into -$15 brings the balance to +$35.", True), ("After paying $22, the account is still overdrawn (negative).", False), "-15 + 50 - 22", "$13", "Show both steps and explain how depositing $50 moved the balance across zero.", "-15 + 50 = +35; 35 - 22 = +$13."),
        ("Football Yardage Drive", "Visual Model: Gain = (+)  |  Loss = (-)\nProblem: A football team loses 6 yards on Play 1, loses 4 yards on Play 2, and gains 15 yards on Play 3. What is their net yardage change?", "+5 yards", ["+5 yards", "-5 yards", "+25 yards", "-10 yards"], ("After Plays 1 and 2, the team's total change is -10 yards.", True), ("Adding +15 to -10 results in +5 yards.", True), "-6 + (-4) + 15", "+5 yards", "Explain how positive and negative integers represent gains and losses in this problem.", "Losses are -6 and -4 (= -10); gain is +15; -10 + 15 = +5 yards."),
        ("Elevator Floor Stops", "Visual Model: Ground Floor = 0  |  Basement Levels = Negative (-)\nProblem: An elevator starts at Basement Level -3, goes up 9 floors, and then goes down 4 floors. Which floor is it on now?", "Floor 2", ["Floor 2", "Floor -2", "Floor 10", "Floor 6"], ("Going up 9 floors from -3 reaches Floor +6.", True), ("Going down 4 floors from +6 reaches Floor -2.", False), "-3 + 9 - 4", "Floor 2", "Describe each move on a vertical number line from start to finish.", "Start at -3, up 9 to +6, down 4 to +2 (Floor 2)."),
        ("Golf Score vs. Par", "Visual Model: Under Par = (-)  |  Over Par = (+)\nProblem: In a 3-hole mini-golf round, Maya scores -2 on Hole 1, +3 on Hole 2, and -4 on Hole 3. What is her total score relative to par?", "-3", ["-3", "+3", "-9", "+1"], ("Combining -2 and +3 gives +1.", True), ("Subtracting 4 from +1 gives -3.", True), "-2 + 3 + (-4)", "-3", "Show how you combined the negative and positive integers to find the final score.", "(-2 + -4) = -6; -6 + 3 = -3 (3 under par)."),
        ("Freezer Science Experiment", "Number Line Model: -20  -15  -10  -5  [0]  +5  +10\nProblem: A beaker of liquid starts at -12°C. A heater raises it by 18°C, and then ice lowers it by 9°C. What is the final temperature?", "-3°C", ["-3°C", "+3°C", "-21°C", "+15°C"], ("Raising -12°C by 18°C reaches +6°C.", True), ("Lowering +6°C by 9°C leaves the temperature above zero.", False), "-12 + 18 - 9", "-3°C", "Explain step by step how you found the final temperature.", "-12 + 18 = +6; 6 - 9 = -3°C."),
        ("Scuba Diver Ascent", "Visual Model: Water Surface = 0 m  |  Underwater = Negative (-)\nProblem: A diver is at -32 meters, swims up 14 meters to see a reef, and then dives down 7 meters. What is the diver's position?", "-25 meters", ["-25 meters", "-53 meters", "+25 meters", "-11 meters"], ("Swimming up 14 meters from -32 brings the diver to -18 meters.", True), ("Diving down 7 meters from -18 brings the diver to -25 meters.", True), "-32 + 14 - 7", "-25 meters", "Show your equation and explain why moving up adds a positive integer.", "-32 + 14 = -18; -18 - 7 = -25 m. Moving toward 0 (up) increases the value."),
        ("Board Game Points", "Visual Model: Bonus = (+)  |  Penalty = (-)\nProblem: Eli starts a turn with -8 points, earns +14 points on a trivia card, and loses 10 points on a penalty space. What is his new score?", "-4 points", ["-4 points", "+4 points", "-32 points", "+16 points"], ("After earning +14 points from -8, Eli has +6 points.", True), ("Losing 10 points from +6 gives Eli +4 points.", False), "-8 + 14 - 10", "-4 points", "Explain how you calculated Eli's score and verify your answer.", "-8 + 14 = +6; +6 - 10 = -4 points."),
        ("Winter Wind Chill Shift", "Number Line Model: -15  -10  -5  [0]  +5  +10\nProblem: At 6 a.m., the wind chill is -9°F. It warms up by 12 degrees by noon, then drops 5 degrees after sunset. What is the temperature after sunset?", "-2°F", ["-2°F", "+2°F", "-26°F", "+8°F"], ("Warming up 12 degrees from -9°F reaches +3°F.", True), ("Dropping 5 degrees from +3°F reaches -2°F.", True), "-9 + 12 - 5", "-2°F", "Show your equation and explain each change on the number line.", "-9 + 12 = +3; +3 - 5 = -2°F."),
    ]
    probes = []
    for title, stim, _, opts, tf1, tf2, f1a, f2a, oeq, rub in items:
        probes.append({
            "title": title,
            "directions": "Use the number line or visual model to represent the real-world integer problem, write an equation, and solve.",
            "stimulus_label": "Visual Model & Integer Problem",
            "stimulus": stim,
            "mc": {"q": "What is the correct final integer answer?", "options": opts, "ans": 0},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": ["Positive (+)", "Negative (-)", "Zero (0)", "Move Right", "Move Left"],
            "fill": [
                {"prompt": "Write the integer equation for this problem: __________________________.", "ans": f1a},
                {"prompt": "Final integer answer with unit: __________________________.", "ans": f2a},
            ],
            "open_ended": {"q": oeq, "scaffold": "First I started at... Then I moved... My final answer is...", "rubric": f"1 pt: {rub}"},
        })
    return {
        "pack_id": "PM-12",
        "short_title": "Real-World Multi-Step Integer Problems",
        "tpt_title": "Integer Word Problems IEP Progress Monitoring 10 Probes & Key Gr 6-8",
        "domain": "Math",
        "grade_band": "6-8",
        "criteria": "85% accuracy (5-6/6 pts) across 4 of 5 opportunities",
        "accommodations": "number line model, integer sign chart, calculator if specified",
        "deidentified_goal": "By ___/___/20___, when given real-world and multi-step problems involving positive and negative integers, _______________ will represent and solve problems using number lines, equations, and written explanations with at least 85% accuracy.",
        "tpt_subjects": ["Numbers", "Special Education"],
        "seo_keywords": "integer word problems progress monitoring, positive and negative integers IEP goals, grades 6-8 special education math, number line models, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm13():
    items = [
        ("Adding Like Denominators", "Visual Model: [3/8] + [2/8] = ?\nProblem: Maya walked 3/8 of a mile to the library and 2/8 of a mile to the park. How far did she walk in total?", "5/8 mile", ["5/8 mile", "5/16 mile", "1/8 mile", "6/8 mile"], ("When denominators are the same, add the numerators and keep the denominator.", True), ("3/8 + 2/8 equals 5/16.", False), "5/8", "8", "Explain why the denominator stays 8 when you add 3/8 + 2/8.", "Both fractions are split into eighths, so 3 eighths + 2 eighths = 5 eighths (5/8)."),
        ("Subtracting Like Denominators", "Visual Model: [7/10] - [3/10] = ?\nProblem: A pitcher held 7/10 of a liter of juice. Students drank 3/10 of a liter. How much juice is left (in simplest form)?", "2/5 liter", ["2/5 liter", "4/20 liter", "10/10 liter", "1/5 liter"], ("7/10 - 3/10 = 4/10, which simplifies to 2/5.", True), ("To subtract like fractions, you subtract the denominators too.", False), "4/10", "2/5", "Show how you subtracted 7/10 - 3/10 and simplified the answer.", "7/10 - 3/10 = 4/10; divide numerator and denominator by 2 to get 2/5."),
        ("Adding Unlike Denominators (1/2 + 1/4)", "Visual Model: 1/2 = 2/4   -->   2/4 + 1/4 = ?\nProblem: A recipe needs 1/2 cup of brown sugar and 1/4 cup of white sugar. How much sugar is needed altogether?", "3/4 cup", ["3/4 cup", "2/6 cup", "1/6 cup", "4/4 cup"], ("A common denominator for 1/2 and 1/4 is 4.", True), ("1/2 + 1/4 equals 2/6.", False), "2/4", "3/4", "Explain how you found a common denominator before adding 1/2 + 1/4.", "Convert 1/2 to 2/4 so denominators match, then 2/4 + 1/4 = 3/4."),
        ("Subtracting Unlike Denominators (5/6 - 1/3)", "Visual Model: 1/3 = 2/6   -->   5/6 - 2/6 = ?\nProblem: Devon had 5/6 of a yard of ribbon and used 1/3 of a yard to wrap a gift. How much ribbon is left (in simplest form)?", "1/2 yard", ["1/2 yard", "4/3 yard", "1/6 yard", "2/3 yard"], ("1/3 is equivalent to 2/6.", True), ("5/6 - 2/6 equals 3/6, which simplifies to 1/2.", True), "2/6", "1/2", "Show your work converting 1/3 to sixths, subtracting, and simplifying.", "1/3 = 2/6; 5/6 - 2/6 = 3/6 = 1/2 yard."),
        ("Adding Unlike Denominators (2/3 + 1/6)", "Visual Model: 2/3 = 4/6   -->   4/6 + 1/6 = ?\nProblem: Leo read for 2/3 of an hour before dinner and 1/6 of an hour after dinner. How long did he read in total?", "5/6 hour", ["5/6 hour", "3/9 hour", "3/6 hour", "1/2 hour"], ("Multiplying numerator and denominator of 2/3 by 2 gives 4/6.", True), ("4/6 + 1/6 simplifies to 1/2.", False), "4/6", "5/6", "Explain step by step how you solved 2/3 + 1/6.", "Rewrite 2/3 as 4/6; add 4/6 + 1/6 = 5/6 hour."),
        ("Multiplying Fractions (2/3 x 3/4)", "Rule Reminder: Multiply numerators across, multiply denominators across, then simplify.\nProblem: A garden plot is 2/3 yard wide and 3/4 yard long. What is the area of the plot?", "1/2 sq yd", ["1/2 sq yd", "5/7 sq yd", "6/7 sq yd", "3/2 sq yd"], ("2 x 3 = 6 and 3 x 4 = 12, giving 6/12.", True), ("6/12 simplifies to 1/2.", True), "6/12", "1/2", "Show how you multiplied 2/3 x 3/4 and simplified to lowest terms.", "(2x3)/(3x4) = 6/12 = 1/2 sq yd."),
        ("Multiplying Fraction by Whole Number", "Visual Model: 4 groups of 2/5  =  4 x (2/5)\nProblem: Each smoothie needs 2/5 cup of yogurt. How much yogurt is needed to make 4 smoothies?", "1 3/5 cups", ["1 3/5 cups", "8/20 cups", "6/5 cups", "2/5 cup"], ("4 x 2/5 equals 8/5.", True), ("8/5 written as a mixed number is 1 3/5.", True), "8/5", "1 3/5", "Explain how you converted the improper fraction 8/5 into a mixed number.", "4 x 2/5 = 8/5; 5 goes into 8 once with 3 left over -> 1 3/5 cups."),
        ("Dividing Fractions (3/4 ÷ 1/2)", "Strategy: Keep - Change - Flip  (3/4 ÷ 1/2  =  3/4 x 2/1)\nProblem: You have 3/4 pound of trail mix and put 1/2 pound into each bag. How many bags can you fill?", "1 1/2 bags", ["1 1/2 bags", "3/8 bag", "2/3 bag", "4/6 bag"], ("Dividing by 1/2 is the same as multiplying by its reciprocal, 2/1.", True), ("3/4 x 2/1 equals 6/4, which simplifies to 1 1/2.", True), "2/1", "1 1/2", "Show the Keep-Change-Flip steps for 3/4 ÷ 1/2 and simplify.", "3/4 x 2/1 = 6/4 = 3/2 = 1 1/2 bags."),
        ("Subtracting Unlike Denominators (3/4 - 1/5)", "Common Denominator: LCM of 4 and 5 is 20.\nProblem: A trail is 3/4 mile long. Eli has walked 1/5 mile so far. How much farther must he walk?", "11/20 mile", ["11/20 mile", "2/1 mile", "2/9 mile", "19/20 mile"], ("3/4 equals 15/20 and 1/5 equals 4/20.", True), ("15/20 - 4/20 equals 11/20.", True), "15/20 - 4/20", "11/20", "Show how you converted both fractions to twentieths and subtracted.", "3/4 = 15/20, 1/5 = 4/20; 15/20 - 4/20 = 11/20 mile."),
        ("Dividing Whole Number by Fraction (6 ÷ 1/3)", "Visual Model: Each whole has 3 thirds.\nProblem: A chef has 6 cups of flour and uses 1/3 cup per pancake batch. How many batches can the chef make?", "18 batches", ["18 batches", "2 batches", "9 batches", "3 batches"], ("6 ÷ 1/3 is solved by multiplying 6 x 3.", True), ("Dividing 6 by 1/3 gives an answer smaller than 6.", False), "6 x 3", "18", "Explain why dividing 6 by 1/3 produces a number larger than 6.", "Each 1 cup holds 3 thirds, so 6 cups hold 6 x 3 = 18 one-third batches."),
    ]
    probes = []
    for title, stim, _, opts, tf1, tf2, f1a, f2a, oeq, rub in items:
        probes.append({
            "title": title,
            "directions": "Use the visual model or fraction rule to solve each fraction operation and simplify your answer.",
            "stimulus_label": "Fraction Visual & Word Problem",
            "stimulus": stim,
            "mc": {"q": "Which answer is correct in simplest form?", "options": opts, "ans": 0},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": ["Common Denominator", "Numerator", "Reciprocal", "Simplify"],
            "fill": [
                {"prompt": "Equivalent fraction or intermediate step: __________________________.", "ans": f1a},
                {"prompt": "Final simplified answer: __________________________.", "ans": f2a},
            ],
            "open_ended": {"q": oeq, "scaffold": "First I... Next I... My simplified answer is...", "rubric": f"1 pt: {rub}"},
        })
    return {
        "pack_id": "PM-13",
        "short_title": "Fraction Operations (Like & Unlike)",
        "tpt_title": "Fraction Operations IEP Progress Monitoring 10 Probes & Answer Key Gr 5-8",
        "domain": "Math",
        "grade_band": "5-8",
        "criteria": "80% accuracy (5/6 pts) across 3 of 4 trials",
        "accommodations": "fraction strips/visuals, multiplication chart, step-by-step anchor card",
        "deidentified_goal": "By ___/___/20___, given computation and real-world problems involving addition, subtraction, multiplication, and division of fractions with like and unlike denominators, _______________ will solve accurately with at least 80% accuracy across 3 out of 4 trials.",
        "tpt_subjects": ["Fractions", "Special Education"],
        "seo_keywords": "fraction operations progress monitoring, add subtract multiply divide fractions IEP goals, like unlike denominators grades 5-8, special education math RTI MTSS, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm14():
    items = [
        ("Counting Forward by 1s (1–20)", "Number Line: 10  11  12  [__]  14  15  [__]  17  18  19  20", "13 and 16", ["13 and 16", "12 and 15", "14 and 17", "11 and 18"], ("The number 14 comes right after 13.", True), ("In counting order, 18 comes before 15.", False), "13", "16", "Put these mixed numbers in sequential order from least to greatest: 19, 12, 15, 11, 17.", "11, 12, 15, 17, 19"),
        ("Skip-Counting by 2s (2–24)", "Number Pattern: 2,  4,  6,  8,  [__],  12,  14,  [__],  18,  20", "10 and 16", ["10 and 16", "9 and 15", "11 and 17", "10 and 18"], ("When skip-counting by 2s, you add 2 each time.", True), ("The number 15 belongs in the skip-counting by 2s pattern starting at 2.", False), "10", "16", "Continue the pattern by writing the next four numbers after 20 when counting by 2s.", "22, 24, 26, 28"),
        ("Skip-Counting by 5s (5–50)", "Number Pattern: 5,  10,  15,  [__],  25,  30,  [__],  40,  45,  50", "20 and 35", ["20 and 35", "18 and 32", "25 and 35", "20 and 40"], ("Every number when counting by 5s from 5 ends in 0 or 5.", True), ("After 45, the next number when counting by 5s is 48.", False), "20", "35", "Write the next four numbers after 50 when skip-counting by 5s.", "55, 60, 65, 70"),
        ("Skip-Counting by 10s (10–100)", "Number Pattern: 10,  20,  30,  [__],  50,  60,  70,  [__],  90,  100", "40 and 80", ["40 and 80", "35 and 75", "45 and 85", "40 and 90"], ("Counting by 10s increases the tens digit by 1 each step.", True), ("The number 70 comes after 80.", False), "40", "80", "Put these tens in order from least to greatest: 90, 30, 60, 10, 50.", "10, 30, 50, 60, 90"),
        ("Sequencing Numbers 20–50", "Number Line Segment: 28,  29,  [__],  31,  32,  33,  [__],  35,  36", "30 and 34", ["30 and 34", "29 and 33", "31 and 35", "20 and 40"], ("30 comes right after 29.", True), ("35 is less than 31.", False), "30", "34", "Put these numbers in sequential order from least to greatest: 44, 27, 39, 31, 48.", "27, 31, 39, 44, 48"),
        ("Skip-Counting by 2s (20–40)", "Number Pattern: 22,  24,  26,  [__],  30,  32,  [__],  36,  38,  40", "28 and 34", ["28 and 34", "27 and 33", "28 and 35", "26 and 32"], ("All numbers in this pattern are even numbers.", True), ("Adding 2 to 38 gives 42.", False), "28", "34", "Write the pattern counting by 2s starting at 40 and ending at 50.", "40, 42, 44, 46, 48, 50"),
        ("Skip-Counting by 5s (50–100)", "Number Pattern: 50,  55,  60,  [__],  70,  75,  [__],  85,  90,  95", "65 and 80", ["65 and 80", "62 and 78", "65 and 85", "60 and 80"], ("65 is 5 more than 60.", True), ("95 + 5 equals 100.", True), "65", "80", "Put these multiples of 5 in order from least to greatest: 85, 55, 95, 65, 75.", "55, 65, 75, 85, 95"),
        ("Sequencing Numbers 50–100", "Number Line Segment: 67,  68,  69,  [__],  71,  72,  [__],  74,  75", "70 and 73", ["70 and 73", "60 and 72", "71 and 74", "69 and 75"], ("70 comes directly after 69.", True), ("73 is greater than 75.", False), "70", "73", "Put these numbers in sequential order from least to greatest: 91, 58, 74, 62, 83.", "58, 62, 74, 83, 91"),
        ("Counting by 10s Off the Decade", "Number Pattern: 14,  24,  34,  [__],  54,  64,  [__],  84,  94", "44 and 74", ["44 and 74", "40 and 70", "45 and 75", "35 and 65"], ("When adding 10 each time, the ones digit (4) stays the same.", True), ("10 more than 84 is 85.", False), "44", "74", "Start at 17 and write five numbers counting forward by 10s.", "17, 27, 37, 47, 57"),
        ("Mixed Pattern Recognition (1–100)", "Pattern A: 10, 15, 20, 25, [__]\nPattern B: 40, 50, 60, 70, [__]", "30 and 80", ["30 and 80", "26 and 71", "35 and 90", "28 and 75"], ("Pattern A is skip-counting by 5s.", True), ("Pattern B is skip-counting by 2s.", False), "30", "80", "Write your own 5-number pattern counting by 2s, 5s, or 10s and name the rule you used.", "Any valid 5-number sequence by 2s, 5s, or 10s with correct rule stated (e.g., 10, 12, 14, 16, 18; rule: +2)."),
    ]
    probes = []
    for title, stim, _, opts, tf1, tf2, f1a, f2a, oeq, rub in items:
        probes.append({
            "title": title,
            "directions": "Use the number line or pattern sequence to find missing numbers, order numbers, and extend skip-counting patterns.",
            "stimulus_label": "Number Line / Sequence Pattern",
            "stimulus": stim,
            "mc": {"q": "Which pair of numbers correctly fills in the two blanks above?", "options": opts, "ans": 0},
            "tf": [{"stmt": tf1[0], "ans": tf1[1]}, {"stmt": tf2[0], "ans": tf2[1]}],
            "word_bank": ["+1", "+2", "+5", "+10", "Least to Greatest"],
            "fill": [
                {"prompt": "First missing number in the sequence: ______________.", "ans": f1a},
                {"prompt": "Second missing number in the sequence: ______________.", "ans": f2a},
            ],
            "open_ended": {"q": oeq, "scaffold": "Write each number neatly with commas between them:", "rubric": f"1 pt: {rub}"},
        })
    return {
        "pack_id": "PM-14",
        "short_title": "Number Sequencing & Skip-Counting",
        "tpt_title": "Number Sequencing & Skip Counting IEP Progress Monitoring 10 Probes K-3",
        "domain": "Math",
        "grade_band": "K-3",
        "criteria": "80% accuracy (5/6 pts) in 4 of 5 opportunities",
        "accommodations": "number line 1-100, hundreds chart, visual sequence starter",
        "deidentified_goal": "By ___/___/20___, given a number line or number sequence from 1 to 100, _______________ will place numbers in sequential order and extend number patterns counting by 1s, 2s, 5s, and 10s with at least 80% accuracy in 4 out of 5 opportunities.",
        "tpt_subjects": ["Numbers", "Special Education"],
        "seo_keywords": "number sequencing skip counting progress monitoring, counting by 2s 5s 10s IEP goals, K-3 special education math, RTI MTSS printables, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def _build_pm15():
    anchor = "Refusal Strategies Anchor Chart:  (1) Say 'No thanks' firmly  |  (2) Walk away  |  (3) Suggest a better activity  |  (4) Use humor / change the subject  |  (5) Find a supportive friend or trusted adult"
    items = [
        ("Skipping Class After Lunch", "Scenario: Two classmates whisper to you in the hallway, 'Come on, let's skip 5th period and hang out behind the bleachers. Nobody will notice.'"),
        ("Copying Homework Answers", "Scenario: Right before math starts, a friend slides their worksheet over and says, 'Just copy mine fast so you don't have to do it, and let me copy your science quiz later.'"),
        ("Teasing a New Student", "Scenario: At the lunch table, a group laughs at a new student's jacket and nudges you: 'Go tell them their coat looks funny—don't be boring!'"),
        ("Posting an Embarrassing Photo", "Scenario: Someone snaps an unflattering photo of a classmate tripping in the gym and urges you: 'Post it to the group chat right now, it'll get tons of likes!'"),
        ("Breaking a Lab Safety Rule", "Scenario: While the teacher helps another group, your lab partner dares you: 'Take off your safety goggles and mix those extra liquids to see what happens!'"),
        ("Taking Snacks Without Paying", "Scenario: Walking through the corner store after school, an older friend says, 'Just slip a candy bar in your backpack—the clerk isn't even looking.'"),
        ("Staying Up Gaming Before a Test", "Scenario: At 11:30 p.m. before a big test, friends in your voice chat shout, 'Don't log off yet! Stay on for three more matches or you're letting the team down!'"),
        ("Vandalizing a Locker", "Scenario: After school, a classmate hands you a permanent marker and says, 'Write something funny on that locker door—everyone else already signed it.'"),
        ("Ignoring Bus Safety Rules", "Scenario: On the afternoon school bus, two kids stand up while the bus is moving and call out, 'Come jump over to the back seat with us while the driver looks ahead!'"),
        ("Daring a Dangerous Bike Trick", "Scenario: At the park, friends point to a steep concrete ramp without helmets and say, 'Go down it with no hands! Don't be scared!'"),
    ]
    probes = []
    for title, scen in items:
        probes.append({
            "title": title,
            "directions": "Read the scenario and review the Refusal Strategies Anchor Chart. Distinguish positive vs. negative peer pressure and identify 3 safe ways to resist.",
            "stimulus_label": "Peer Pressure Scenario & Refusal Anchor Chart",
            "stimulus": f"{scen}\n{anchor}",
            "mc": {
                "q": "What type of peer pressure is shown in this scenario, and what is the safest response?",
                "options": [
                    "Negative peer pressure; firmly decline and use a safe refusal strategy.",
                    "Positive peer pressure; go along so your friends stay happy.",
                    "Positive peer pressure; wait until an adult leaves before doing it.",
                    "Not peer pressure; do it once to fit in."
                ],
                "ans": 0,
            },
            "tf": [
                {"stmt": "Positive peer pressure encourages healthy, respectful, or safe choices (like studying or joining a club).", "ans": True},
                {"stmt": "Walking away or suggesting a safer activity is a respectful way to resist negative peer pressure.", "ans": True},
            ],
            "word_bank": ["negative", "walk away", "suggest a better activity", "trusted adult"],
            "fill": [
                {"prompt": "Pressuring someone to break rules or take unsafe risks is ______________ peer pressure.", "ans": "negative"},
                {"prompt": "If someone keeps pressuring you after you say no, you can ______________ or get help from a ______________.", "ans": "walk away / trusted adult"},
            ],
            "open_ended": {
                "q": "Using the anchor chart, write THREE specific ways you could resist the negative peer pressure in this scenario (include what you would say or do).",
                "scaffold": "1. I could say...   2. I could...   3. If they keep pushing, I could...",
                "rubric": "1 pt: Names 3 distinct, appropriate refusal strategies from the anchor chart (e.g., say 'no thanks' firmly, walk away, suggest a better activity, change the subject, find a supportive friend/adult) applied to the scenario.",
            },
        })
    return {
        "pack_id": "PM-15",
        "short_title": "Resisting Negative Peer Pressure (SEL)",
        "tpt_title": "Resisting Peer Pressure SEL IEP Progress Monitoring 10 Probes Gr 5-10",
        "domain": "SEL / Responsible Decision Making",
        "grade_band": "5-10",
        "criteria": "80% accuracy (identify 3 refusal strategies) across 4 of 5 scenarios",
        "accommodations": "refusal strategies anchor chart, role-play cues, sentence starters",
        "deidentified_goal": "By ___/___/20___, given a social scenario involving peer pressure and an anchor chart of refusal strategies, _______________ will distinguish positive vs. negative peer pressure and identify at least 3 appropriate ways to resist negative peer pressure with at least 80% accuracy.",
        "tpt_subjects": ["Social Emotional Learning", "Special Education"],
        "seo_keywords": "resisting negative peer pressure progress monitoring, SEL IEP goals responsible decision making, refusal skills worksheets grades 5-10, special education counseling RTI MTSS, multiple choice true false fill in the blank open ended, data sheet, answer key",
        "probes": probes,
    }


def get_part3_packs():
    return [_build_pm11(), _build_pm12(), _build_pm13(), _build_pm14(), _build_pm15()]
