import type { Exercise } from '@/lib/types';

/**
 * CURATED exercise list — ~78 widely-known, modern lifts.
 *
 * Filtered from yuhonas/free-exercise-db (Public Domain) by name whitelist,
 * then re-tagged with specific equipment slugs (smith-machine, hack-squat,
 * leg-press, pec-deck, etc.) via name-based heuristics.
 *
 * Regenerate: node scripts/curate-exercises.mjs /tmp/free-exercise-db.json
 */

export const CURATED_EXERCISES: Exercise[] = [
  {
    "id": "90-90-hamstring",
    "name": "90/90 Hamstring",
    "aliases": [],
    "category": "stretching",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "equipment": [
      "bodyweight"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Lie on your back, with one leg extended straight out.",
      "With the other leg, bend the hip and knee to 90 degrees. You may brace your leg with your hands if necessary. This will be your starting position.",
      "Extend your leg straight into the air, pausing briefly at the top. Return the leg to the starting position.",
      "Repeat for 10-20 repetitions, and then switch to the other leg."
    ]
  },
  {
    "id": "barbell-bench-press-medium-grip",
    "name": "Barbell Bench Press - Medium Grip",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Lie back on a flat bench. Using a medium width grip (a grip that creates a 90-degree angle in the middle of the movement between the forearms and the upper arms), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
      "From the starting position, breathe in and begin coming down slowly until the bar touches your middle chest.",
      "After a brief pause, push the bar back to the starting position as you breathe out. Focus on pushing the bar using your chest muscles. Lock your arms and squeeze your chest in the contracted position at the top of the motion, hold for a second and then start coming down slowly again. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, place the bar back in the rack."
    ]
  },
  {
    "id": "barbell-curl",
    "name": "Barbell Curl",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Stand up with your torso upright while holding a barbell at a shoulder-width grip. The palm of your hands should be facing forward and the elbows should be close to the torso. This will be your starting position.",
      "While holding the upper arms stationary, curl the weights forward while contracting the biceps as you breathe out. Tip: Only the forearms should move.",
      "Continue the movement until your biceps are fully contracted and the bar is at shoulder level. Hold the contracted position for a second and squeeze the biceps hard.",
      "Slowly begin to bring the bar back to starting position as your breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "barbell-deadlift",
    "name": "Barbell Deadlift",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lower-back"
    ],
    "secondaryMuscles": [
      "calves",
      "forearms",
      "glutes",
      "hamstrings",
      "lats",
      "upper-back",
      "quads",
      "traps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Stand in front of a loaded barbell.",
      "While keeping the back as straight as possible, bend your knees, bend forward and grasp the bar using a medium (shoulder width) overhand grip. This will be the starting position of the exercise. Tip: If it is difficult to hold on to the bar with this grip, alternate your grip or use wrist straps.",
      "While holding the bar, start the lift by pushing with your legs while simultaneously getting your torso to the upright position as you breathe out. In the upright position, stick your chest out and contract the back by bringing the shoulder blades back. Think of how the soldiers in the military look when they are in standing in attention.",
      "Go back to the starting position by bending at the knees while simultaneously leaning the torso forward at the waist while keeping the back straight. When the weights on the bar touch the floor you are back at the starting position and ready to perform another repetition.",
      "Perform the amount of repetitions prescribed in the program."
    ]
  },
  {
    "id": "barbell-hip-thrust",
    "name": "Barbell Hip Thrust",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "calves",
      "hamstrings"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Begin seated on the ground with a bench directly behind you. Have a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise.",
      "Roll the bar so that it is directly above your hips, and lean back against the bench so that your shoulder blades are near the top of it.",
      "Begin the movement by driving through your feet, extending your hips vertically through the bar. Your weight should be supported by your shoulder blades and your feet. Extend as far as possible, then reverse the motion to return to the starting position."
    ]
  },
  {
    "id": "barbell-lunge",
    "name": "Barbell Lunge",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack just below shoulder level. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
      "Hold on to the bar using both arms at each side and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
      "Step away from the rack and step forward with your right leg and squat down through your hips, while keeping the torso upright and maintaining balance. Inhale as you go down. Note: Do not allow your knee to go forward beyond your toes as you come down, as this will put undue stress on the knee joint. li>",
      "Using mainly the heel of your foot, push up and go back to the starting position as you exhale.",
      "Repeat the movement for the recommended amount of repetitions and then perform with the left leg."
    ]
  },
  {
    "id": "barbell-shrug",
    "name": "Barbell Shrug",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "barbell"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Stand up straight with your feet at shoulder width as you hold a barbell with both hands in front of you using a pronated grip (palms facing the thighs). Tip: Your hands should be a little wider than shoulder width apart. You can use wrist wraps for this exercise for a better grip. This will be your starting position.",
      "Raise your shoulders up as far as you can go as you breathe out and hold the contraction for a second. Tip: Refrain from trying to lift the barbell by using your biceps.",
      "Slowly return to the starting position as you breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "barbell-shrug-behind-the-back",
    "name": "Barbell Shrug Behind The Back",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [
      "forearms",
      "upper-back"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Stand up straight with your feet at shoulder width as you hold a barbell with both hands behind your back using a pronated grip (palms facing back). Tip: Your hands should be a little wider than shoulder width apart. You can use wrist wraps for this exercise for better grip. This will be your starting position.",
      "Raise your shoulders up as far as you can go as you breathe out and hold the contraction for a second. Tip: Refrain from trying to lift the barbell by using your biceps. The arms should remain stretched out at all times.",
      "Slowly return to the starting position as you breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "barbell-squat",
    "name": "Barbell Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack to just below shoulder level. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
      "Hold on to the bar using both arms at each side and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
      "Step away from the rack and position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times and also maintain a straight back. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section).",
      "Begin to slowly lower the bar by bending the knees and hips as you maintain a straight posture with the head up. Continue down until the angle between the upper leg and the calves becomes slightly less than 90-degrees. Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "barbell-squat-to-a-bench",
    "name": "Barbell Squat To A Bench",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "advanced",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "This exercise is best performed inside a squat rack for safety purposes. To begin, first place a flat bench or a box behind you. The flat bench is used to teach you to set your hips back and to hit depth.",
      "Then, set the bar on a rack that best matches your height. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
      "Hold on to the bar using both arms at each side and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
      "Step away from the rack and position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times as looking down will get you off balance and also maintain a straight back. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section).",
      "Begin to slowly lower the bar by bending the knees and sitting your hips back as you maintain a straight posture with the head up. Continue down until you slightly touch the bench behind you. Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot as you straighten the legs and extend the hips to go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "cable-crossover",
    "name": "Cable Crossover",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts"
    ],
    "equipment": [
      "cables"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "To get yourself into the starting position, place the pulleys on a high position (above your head), select the resistance to be used and hold the pulleys in each hand.",
      "Step forward in front of an imaginary straight line between both pulleys while pulling your arms together in front of you. Your torso should have a small forward bend from the waist. This will be your starting position.",
      "With a slight bend on your elbows in order to prevent stress at the biceps tendon, extend your arms to the side (straight out at both sides) in a wide arc until you feel a stretch on your chest. Breathe in as you perform this portion of the movement. Tip: Keep in mind that throughout the movement, the arms and torso should remain stationary; the movement should only occur at the shoulder joint.",
      "Return your arms back to the starting position as you breathe out. Make sure to use the same arc of motion used to lower the weights.",
      "Hold for a second at the starting position and repeat the movement for the prescribed amount of repetitions."
    ]
  },
  {
    "id": "cable-crunch",
    "name": "Cable Crunch",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "cables"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Kneel below a high pulley that contains a rope attachment.",
      "Grasp cable rope attachment and lower the rope until your hands are placed next to your face.",
      "Flex your hips slightly and allow the weight to hyperextend the lower back. This will be your starting position.",
      "With the hips stationary, flex the waist as you contract the abs so that the elbows travel towards the middle of the thighs. Exhale as you perform this portion of the movement and hold the contraction for a second.",
      "Slowly return to the starting position as you inhale. Tip: Make sure that you keep constant tension on the abs throughout the movement. Also, do not choose a weight so heavy that the lower back handles the brunt of the work.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "chin-up",
    "name": "Chin-Up",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "forearms",
      "upper-back"
    ],
    "equipment": [
      "pull-up-bar"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Grab the pull-up bar with the palms facing your torso and a grip closer than the shoulder width.",
      "As you have both arms extended in front of you holding the bar at the chosen grip width, keep your torso as straight as possible while creating a curvature on your lower back and sticking your chest out. This is your starting position. Tip: Keeping the torso as straight as possible maximizes biceps stimulation while minimizing back involvement.",
      "As you breathe out, pull your torso up until your head is around the level of the pull-up bar. Concentrate on using the biceps muscles in order to perform the movement. Keep the elbows close to your body. Tip: The upper torso should remain stationary as it moves through space and only the arms should move. The forearms should do no other work other than hold the bar.",
      "After a second of squeezing the biceps in the contracted position, slowly lower your torso back to the starting position; when your arms are fully extended. Breathe in as you perform this portion of the movement.",
      "Repeat this motion for the prescribed amount of repetitions."
    ]
  },
  {
    "id": "clean-and-jerk",
    "name": "Clean and Jerk",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "abs",
      "glutes",
      "hamstrings",
      "lower-back",
      "quads",
      "traps",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "advanced",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "With a barbell on the floor close to the shins, take an overhand or hook grip just outside the legs. Lower your hips with the weight focused on the heels, back straight, head facing forward, chest up, with your shoulders just in front of the bar. This will be your starting position.",
      "Begin the first pull by driving through the heels, extending your knees. Your back angle should stay the same, and your arms should remain straight. Move the weight with control as you continue to above the knees.",
      "Next comes the second pull, the main source of acceleration for the clean. As the bar approaches the mid-thigh position, begin extending through the hips. In a jumping motion, accelerate by extending the hips, knees, and ankles, using speed to move the bar upward. There should be no need to actively pull through the arms to accelerate the weight; at the end of the second pull, the body should be fully extended, leaning slightly back, with the arms still extended.",
      "As full extension is achieved, transition into the third pull by aggressively shrugging and flexing the arms with the elbows up and out. At peak extension, aggressively pull yourself down, rotating your elbows under the bar as you do so. Receive the bar in a front squat position, the depth of which is dependent upon the height of the bar at the end of the third pull. The bar should be racked onto the protracted shoulders, lightly touching the throat with the hands relaxed. Continue to descend to the bottom squat position, which will help in the recovery.",
      "Immediately recover by driving through the heels, keeping the torso upright and elbows up. Continue until you have risen to a standing position.",
      "The second phase is the jerk, which raises the weight overhead. Standing with the weight racked on the front of the shoulders, begin with the dip. With your feet directly under your hips, flex the knees without moving the hips backward. Go down only slightly, and reverse direction as powerfully as possible.",
      "Drive through the heels create as much speed and force as possible, and be sure to move your head out of the way as the bar leaves the shoulders.",
      "At this moment as the feet leave the floor, the feet must be placed into the receiving position as quickly as possible. In the brief moment the feet are not actively driving against the platform, the athletes effort to push the bar up will drive them down. The feet should be split, with one foot forward, and one foot back. Receive the bar with the arms locked out overhead. Return to a standing position."
    ]
  },
  {
    "id": "clean-and-press",
    "name": "Clean and Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "abs",
      "calves",
      "glutes",
      "hamstrings",
      "lower-back",
      "upper-back",
      "quads",
      "traps",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Assume a shoulder-width stance, with knees inside the arms. Now while keeping the back flat, bend at the knees and hips so that you can grab the bar with the arms fully extended and a pronated grip that is slightly wider than shoulder width. Point the elbows out to sides. The bar should be close to the shins. Position the shoulders over or slightly ahead of the bar. Establish a flat back posture. This will be your starting position.",
      "Begin to pull the bar by extending the knees. Move your hips forward and raise the shoulders at the same rate while keeping the angle of the back constant; continue to lift the bar straight up while keeping it close to your body.",
      "As the bar passes the knee, extend at the ankles, knees, and hips forcefully, similar to a jumping motion. As you do so, continue to guide the bar with your hands, shrugging your shoulders and using the momentum from your movement to pull the bar as high as possible. The bar should travel close to your body, and you should keep your elbows out.",
      "At maximum elevation, your feet should clear the floor and you should start to pull yourself under the bar. The mechanics of this could change slightly, depending on the weight used. You should descend into a squatting position as you pull yourself under the bar.",
      "As the bar hits terminal height, rotate your elbows around and under the bar. Rack the bar across the front of the shoulders while keeping the torso erect and flexing the hips and knees to absorb the weight of the bar.",
      "Stand to full height, holding the bar in the clean position.",
      "Without moving your feet, press the bar overhead as you exhale. Lower the bar under control ."
    ]
  },
  {
    "id": "crunches",
    "name": "Crunches",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "bodyweight"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Lie flat on your back with your feet flat on the ground, or resting on a bench with your knees bent at a 90 degree angle. If you are resting your feet on a bench, place them three to four inches apart and point your toes inward so they touch.",
      "Now place your hands lightly on either side of your head keeping your elbows in. Tip: Don't lock your fingers behind your head.",
      "While pushing the small of your back down in the floor to better isolate your abdominal muscles, begin to roll your shoulders off the floor.",
      "Continue to push down as hard as you can with your lower back as you contract your abdominals and exhale. Your shoulders should come up off the floor only about four inches, and your lower back should remain on the floor. At the top of the movement, contract your abdominals hard and keep the contraction for a second. Tip: Focus on slow, controlled movement - don't cheat yourself by using momentum.",
      "After the one second contraction, begin to come down slowly again to the starting position as you inhale.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "decline-dumbbell-bench-press",
    "name": "Decline Dumbbell Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Secure your legs at the end of the decline bench and lie down with a dumbbell on each hand on top of your thighs. The palms of your hand will be facing each other.",
      "Once you are laying down, move the dumbbells in front of you at shoulder width.",
      "Once at shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. This will be your starting position.",
      "Bring down the weights slowly to your side as you breathe out. Keep full control of the dumbbells at all times. Tip: Throughout the motion, the forearms should always be perpendicular to the floor.",
      "As you breathe out, push the dumbbells up using your pectoral muscles. Lock your arms in the contracted position, squeeze your chest, hold for a second and then start coming down slowly. Tip: It should take at least twice as long to go down than to come up..",
      "Repeat the movement for the prescribed amount of repetitions of your training program."
    ]
  },
  {
    "id": "decline-dumbbell-flyes",
    "name": "Decline Dumbbell Flyes",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Secure your legs at the end of the decline bench and lie down with a dumbbell on each hand on top of your thighs. The palms of your hand will be facing each other.",
      "Once you are laying down, move the dumbbells in front of you at shoulder width. The palms of the hands should be facing each other and the arms should be perpendicular to the floor and fully extended. This will be your starting position.",
      "With a slight bend on your elbows in order to prevent stress at the biceps tendon, lower your arms out at both sides in a wide arc until you feel a stretch on your chest. Breathe in as you perform this portion of the movement. Tip: Keep in mind that throughout the movement, the arms should remain stationary; the movement should only occur at the shoulder joint.",
      "Return your arms back to the starting position as you squeeze your chest muscles and breathe out. Tip: Make sure to use the same arc of motion used to lower the weights.",
      "Hold for a second at the contracted position and repeat the movement for the prescribed amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-bench-press",
    "name": "Dumbbell Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Lie down on a flat bench with a dumbbell in each hand resting on top of your thighs. The palms of your hands will be facing each other.",
      "Then, using your thighs to help raise the dumbbells up, lift the dumbbells one at a time so that you can hold them in front of you at shoulder width.",
      "Once at shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. The dumbbells should be just to the sides of your chest, with your upper arm and forearm creating a 90 degree angle. Be sure to maintain full control of the dumbbells at all times. This will be your starting position.",
      "Then, as you breathe out, use your chest to push the dumbbells up. Lock your arms at the top of the lift and squeeze your chest, hold for a second and then begin coming down slowly. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
      "Repeat the movement for the prescribed amount of repetitions of your training program."
    ]
  },
  {
    "id": "dumbbell-bench-press-with-neutral-grip",
    "name": "Dumbbell Bench Press with Neutral Grip",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Take a dumbbell in each hand and lay back onto a flat bench. Your feet should be flat on the floor and your shoulder blades retracted.",
      "Maintaining a neutral grip, palms facing each other, begin with your arms extended directly above you, perpendicular to the floor. This will be your starting position.",
      "Begin the movement by flexing the elbow, lowering the upper arms to the side. Descend until the dumbbells are to your torso.",
      "Pause, then extend the elbow and return to the starting position."
    ]
  },
  {
    "id": "dumbbell-flyes",
    "name": "Dumbbell Flyes",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Lie down on a flat bench with a dumbbell on each hand resting on top of your thighs. The palms of your hand will be facing each other.",
      "Then using your thighs to help raise the dumbbells, lift the dumbbells one at a time so you can hold them in front of you at shoulder width with the palms of your hands facing each other. Raise the dumbbells up like you're pressing them, but stop and hold just before you lock out. This will be your starting position.",
      "With a slight bend on your elbows in order to prevent stress at the biceps tendon, lower your arms out at both sides in a wide arc until you feel a stretch on your chest. Breathe in as you perform this portion of the movement. Tip: Keep in mind that throughout the movement, the arms should remain stationary; the movement should only occur at the shoulder joint.",
      "Return your arms back to the starting position as you squeeze your chest muscles and breathe out. Tip: Make sure to use the same arc of motion used to lower the weights.",
      "Hold for a second at the contracted position and repeat the movement for the prescribed amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-shoulder-press",
    "name": "Dumbbell Shoulder Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "While holding a dumbbell in each hand, sit on a military press bench or utility bench that has back support. Place the dumbbells upright on top of your thighs.",
      "Now raise the dumbbells to shoulder height one at a time using your thighs to help propel them up into position.",
      "Make sure to rotate your wrists so that the palms of your hands are facing forward. This is your starting position.",
      "Now, exhale and push the dumbbells upward until they touch at the top.",
      "Then, after a brief pause at the top contracted position, slowly lower the weights back down to the starting position while inhaling.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-shrug",
    "name": "Dumbbell Shrug",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Stand erect with a dumbbell on each hand (palms facing your torso), arms extended on the sides.",
      "Lift the dumbbells by elevating the shoulders as high as possible while you exhale. Hold the contraction at the top for a second. Tip: The arms should remain extended at all times. Refrain from using the biceps to help lift the dumbbells. Only the shoulders should be moving up and down.",
      "Lower the dumbbells back to the original position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-squat",
    "name": "Dumbbell Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Stand up straight while holding a dumbbell on each hand (palms facing the side of your legs).",
      "Position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times as looking down will get you off balance and also maintain a straight back. This will be your starting position. Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section.",
      "Begin to slowly lower your torso by bending the knees as you maintain a straight posture with the head up. Continue down until your thighs are parallel to the floor. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise your torso as you exhale by pushing the floor with the heel of your foot mainly as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-squat-to-a-bench",
    "name": "Dumbbell Squat To A Bench",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Stand up straight with a flat bench behind you while holding a dumbbell on each hand (palms facing the side of your legs).",
      "Position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times as looking down will get you off balance and also maintain a straight back. This will be your starting position. Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section.",
      "Begin to slowly lower your torso by bending the knees as you maintain a straight posture with the head up. Continue down until you slightly touch the bench behind you. Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot mainly as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "dumbbell-tricep-extension-pronated-grip",
    "name": "Dumbbell Tricep Extension -Pronated Grip",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Lie down on a flat bench holding two dumbbells directly above your shoulders. Your arms should be fully extended and form a 90 degree angle from your torso and the floor.",
      "The palms of your hands should be facing forward, and your elbows should be tucked in. This will be your starting position.",
      "Now, inhale and slowly lower the dumbbells until they are near your ears. Be sure to keep your upper arms stationary and your elbows tucked in.",
      "Then, exhale and use your triceps to return the weight to the starting position."
    ]
  },
  {
    "id": "face-pull",
    "name": "Face Pull",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "upper-back"
    ],
    "equipment": [
      "cables"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Facing a high pulley with a rope or dual handles attached, pull the weight directly towards your face, separating your hands as you do so. Keep your upper arms parallel to the ground."
    ]
  },
  {
    "id": "glute-ham-raise",
    "name": "Glute Ham Raise",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes"
    ],
    "equipment": [
      "ghr-bench"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Begin by adjusting the equipment to fit your body. Place your feet against the footplate in between the rollers as you lie facedown. Your knees should be just behind the pad.",
      "Start from the bottom of the movement. Keep your back arched as you begin the movement by flexing the knees. Drive your toes into the foot plate as you do so. Keep your upper body straight, and continue until your body is upright.",
      "Return to the starting position, keeping your descent under control."
    ]
  },
  {
    "id": "goblet-squat",
    "name": "Goblet Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "side-delts"
    ],
    "equipment": [
      "kettlebells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Stand holding a light kettlebell by the horns close to your chest. This will be your starting position.",
      "Squat down between your legs until your hamstrings are on your calves. Keep your chest and head up and your back straight.",
      "At the bottom position, pause and use your elbows to push your knees out. Return to the starting position, and repeat for 10-20 repetitions."
    ]
  },
  {
    "id": "hack-squat",
    "name": "Hack Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "hack-squat"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Place the back of your torso against the back pad of the machine and hook your shoulders under the shoulder pads provided.",
      "Position your legs in the platform using a shoulder width medium stance with the toes slightly pointed out. Tip: Keep your head up at all times and also maintain the back on the pad at all times.",
      "Place your arms on the side handles of the machine and disengage the safety bars (which on most designs is done by moving the side handles from a facing front position to a diagonal position).",
      "Now straighten your legs without locking the knees. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances described in the foot positioning section).",
      "Begin to slowly lower the unit by bending the knees as you maintain a straight posture with the head up (back on the pad at all times). Continue down until the angle between the upper leg and the calves becomes slightly less than 90-degrees (which is the point in which the upper legs are below parallel to the floor). Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the unit as you exhale by pushing the floor with mainly with the heel of your foot as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "hang-clean",
    "name": "Hang Clean",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "forearms",
      "glutes",
      "hamstrings",
      "lower-back",
      "side-delts",
      "traps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Begin with a shoulder width, double overhand or hook grip, with the bar hanging at the mid thigh position. Your back should be straight and inclined slightly forward.",
      "Begin by aggressively extending through the hips, knees and ankles, driving the weight upward. As you do so, shrug your shoulders towards your ears.",
      "Immediately recover by driving through the heels, keeping the torso upright and elbows up. Continue until you have risen to a standing position."
    ]
  },
  {
    "id": "hanging-leg-raise",
    "name": "Hanging Leg Raise",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "pull-up-bar"
    ],
    "level": "advanced",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Hang from a chin-up bar with both arms extended at arms length in top of you using either a wide grip or a medium grip. The legs should be straight down with the pelvis rolled slightly backwards. This will be your starting position.",
      "Raise your legs until the torso makes a 90-degree angle with the legs. Exhale as you perform this movement and hold the contraction for a second or so.",
      "Go back slowly to the starting position as you breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "hyperextensions-back-extensions",
    "name": "Hyperextensions (Back Extensions)",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lower-back"
    ],
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "back-extension-bench"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Lie face down on a hyperextension bench, tucking your ankles securely under the footpads.",
      "Adjust the upper pad if possible so your upper thighs lie flat across the wide pad, leaving enough room for you to bend at the waist without any restriction.",
      "With your body straight, cross your arms in front of you (my preference) or behind your head. This will be your starting position. Tip: You can also hold a weight plate for extra resistance in front of you under your crossed arms.",
      "Start bending forward slowly at the waist as far as you can while keeping your back flat. Inhale as you perform this movement. Keep moving forward until you feel a nice stretch on the hamstrings and you can no longer keep going without a rounding of the back. Tip: Never round the back as you perform this exercise. Also, some people can go farther than others. The key thing is that you go as far as your body allows you to without rounding the back.",
      "Slowly raise your torso back to the initial position as you inhale. Tip: Avoid the temptation to arch your back past a straight line. Also, do not swing the torso at any time in order to protect the back from injury.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "hyperextensions-with-no-hyperextension-bench",
    "name": "Hyperextensions With No Hyperextension Bench",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lower-back"
    ],
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "back-extension-bench"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "With someone holding down your legs, slide yourself down to the edge a flat bench until your hips hang off the end of the bench. Tip: Your entire upper body should be hanging down towards the floor. Also, you will be in the same position as if you were on a hyperextension bench but the range of motion will be shorter due to the height of the flat bench vs. that of the hyperextension bench.",
      "With your body straight, cross your arms in front of you (my preference) or behind your head. This will be your starting position. Tip: You can also hold a weight plate for extra resistance in front of you under your crossed arms.",
      "Start bending forward slowly at the waist as far as you can while keeping your back flat. Inhale as you perform this movement. Keep moving forward until you almost touch the floor or you feel a nice stretch on the hamstrings (whichever comes first). Tip: Never round the back as you perform this exercise.",
      "Slowly raise your torso back to the initial position as you exhale. Tip: Avoid the temptation to arch your back past a straight line. Also, do not swing the torso at any time in order to protect the back from injury.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "incline-dumbbell-curl",
    "name": "Incline Dumbbell Curl",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Sit back on an incline bench with a dumbbell in each hand held at arms length. Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward. This will be your starting position.",
      "While holding the upper arm stationary, curl the weights forward while contracting the biceps as you breathe out. Only the forearms should move. Continue the movement until your biceps are fully contracted and the dumbbells are at shoulder level. Hold the contracted position for a second.",
      "Slowly begin to bring the dumbbells back to starting position as your breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "incline-dumbbell-flyes",
    "name": "Incline Dumbbell Flyes",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Hold a dumbbell on each hand and lie on an incline bench that is set to an incline angle of no more than 30 degrees.",
      "Extend your arms above you with a slight bend at the elbows.",
      "Now rotate the wrists so that the palms of your hands are facing you. Tip: The pinky fingers should be next to each other. This will be your starting position.",
      "As you breathe in, start to slowly lower the arms to the side while keeping the arms extended and while rotating the wrists until the palms of the hand are facing each other. Tip: At the end of the movement the arms will be by your side with the palms facing the ceiling.",
      "As you exhale start to bring the dumbbells back up to the starting position by reversing the motion and rotating the hands so that the pinky fingers are next to each other again. Tip: Keep in mind that the movement will only happen at the shoulder joint and at the wrist. There is no motion that happens at the elbow joint.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "incline-dumbbell-press",
    "name": "Incline Dumbbell Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "dumbbells"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Lie back on an incline bench with a dumbbell in each hand atop your thighs. The palms of your hands will be facing each other.",
      "Then, using your thighs to help push the dumbbells up, lift the dumbbells one at a time so that you can hold them at shoulder width.",
      "Once you have the dumbbells raised to shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. This will be your starting position.",
      "Be sure to keep full control of the dumbbells at all times. Then breathe out and push the dumbbells up with your chest.",
      "Lock your arms at the top, hold for a second, and then start slowly lowering the weight. Tip Ideally, lowering the weights should take about twice as long as raising them.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, place the dumbbells back on your thighs and then on the floor. This is the safest manner to release the dumbbells."
    ]
  },
  {
    "id": "kettlebell-pass-between-the-legs",
    "name": "Kettlebell Pass Between The Legs",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [
      "glutes",
      "hamstrings",
      "side-delts"
    ],
    "equipment": [
      "kettlebells"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Place one kettlebell between your legs and take a comfortable stance. Bend over by pushing your butt out and keeping your back flat.",
      "Pick up a kettlebell and pass it to your other hand between your legs, in the fashion of a \"W\". Go back and forth for several repetitions."
    ]
  },
  {
    "id": "kettlebell-windmill",
    "name": "Kettlebell Windmill",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [
      "glutes",
      "hamstrings",
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "kettlebells"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Place a kettlebell in front of your lead foot and clean and press it overhead with your opposite arm. Clean the kettlebell to your shoulder by extending through the legs and hips as you pull the kettlebell towards your shoulders. Rotate your wrist as you do so, so that the palm faces forward. Press it overhead by extending the elbow.",
      "Keeping the kettlebell locked out at all times, push your butt out in the direction of the locked out kettlebell. Turn your feet out at a forty-five degree angle from the arm with the locked out kettlebell. Bending at the hip to one side, sticking your butt out, slowly lean until you can touch the floor with your free hand. Keep your eyes on the kettlebell that you hold over your head at all times.",
      "Pause for a second after reaching the ground and reverse the motion back to the starting position."
    ]
  },
  {
    "id": "leg-press",
    "name": "Leg Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "leg-press"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Using a leg press machine, sit down on the machine and place your legs on the platform directly in front of you at a medium (shoulder width) foot stance. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances described in the foot positioning section).",
      "Lower the safety bars holding the weighted platform in place and press the platform all the way up until your legs are fully extended in front of you. Tip: Make sure that you do not lock your knees. Your torso and the legs should make a perfect 90-degree angle. This will be your starting position.",
      "As you inhale, slowly lower the platform until your upper and lower legs make a 90-degree angle.",
      "Pushing mainly with the heels of your feet and using the quadriceps go back to the starting position as you exhale.",
      "Repeat for the recommended amount of repetitions and ensure to lock the safety pins properly once you are done. You do not want that platform falling on you fully loaded."
    ]
  },
  {
    "id": "machine-bench-press",
    "name": "Machine Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "chest-press-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Sit down on the Chest Press Machine and select the weight.",
      "Step on the lever provided by the machine since it will help you to bring the handles forward so that you can grab the handles and fully extend the arms.",
      "Grab the handles with a palms-down grip and lift your elbows so that your upper arms are parallel to the floor to the sides of your torso. Tip: Your forearms will be pointing forward since you are grabbing the handles. Once you bring the handles forward and extend the arms you will be at the starting position.",
      "Now bring the handles back towards you as you breathe in.",
      "Push the handles away from you as you flex your pecs and you breathe out. Hold the contraction for a second before going back to the starting position.",
      "Repeat for the recommended amount of reps.",
      "When finished step on the lever again and slowly get the handles back to their original place."
    ]
  },
  {
    "id": "plank",
    "name": "Plank",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "bodyweight"
    ],
    "level": "beginner",
    "force": "static",
    "mechanic": "isolation",
    "instructions": [
      "Get into a prone position on the floor, supporting your weight on your toes and your forearms. Your arms are bent and directly below the shoulder.",
      "Keep your body straight at all times, and hold this position as long as possible. To increase difficulty, an arm or leg can be raised."
    ]
  },
  {
    "id": "power-clean",
    "name": "Power Clean",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves",
      "forearms",
      "glutes",
      "lower-back",
      "upper-back",
      "quads",
      "side-delts",
      "traps",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Stand with your feet slightly wider than shoulder width apart and toes pointing out slightly.",
      "Squat down and grasp bar with a closed, pronated grip. Your hands should be slightly wider than shoulder width apart outside knees with elbows fully extended.",
      "Place the bar about 1 inch in front of your shins and over the balls of your feet.",
      "Your back should be flat or slightly arched, your chest held up and out and your shoulder blades should be retracted.",
      "Keep your head in a neutral position (in line with vertebral column and not tilted or rotated) with your eyes focused straight ahead. Inhale during this phase.",
      "Lift the bar from the floor by forcefully extending the hips and the knees as you exhale. Tip: The upper torso should maintain the same angle. Do not bend at the waist yet and do not let the hips rise before the shoulders (this would have the effect of pushing the glutes in the air and stretching the hamstrings.",
      "Keep elbows fully extended with the head in a neutral position and the shoulders over the bar.",
      "As the bar raises keep it as close to the shins as possible.",
      "As the bar passes the knees, thrust your hips forward and slightly bend the knees to avoid locking them. Tip: At this point your thighs should be against the bar.",
      "Keep the back flat or slightly arched, elbows fully extended and your head neutral. Tip: You will hold your breath until the next phase.",
      "Inhale and then forcefully and quickly extend your hips and knees and stand on your toes.",
      "Keep the bar as close to your body as possible. Tip: Your back should be flat with the elbows pointed out to the sides and your head in a neutral position. Also, keep your shoulders over the bar and arms straight as long as possible.",
      "When your lower body joints are fully extended, shrug the shoulders upward rapidly without letting the elbows flex yet. Exhale during this portion of the movement.",
      "As the shoulders reach their highest elevation flex your elbows to begin pulling your body under the bar.",
      "Continue to pull the arms as high and as long as possible. Tip: Due to the explosive nature of this phase, your torso will be erect or with an arched back, your head will be tilted back slightly and your feet may lose contact with the floor.",
      "After the lower body has fully extended and the bar reaches near maximal height, pull your body under the bar and rotate the arms around and under the bar.",
      "Simultaneously, flex the hips and knees into a quarter squat position.",
      "Once the arms are under the bar, inhale and then lift your elbows to position the upper arms parallel to the floor. Rack the bar across the front of your collar bones and front shoulder muscles.",
      "Catch the bar with an erect and tight torso, a neutral head position and flat feet. Exhale during this movement.",
      "Stand up by extending the hips and knees to a fully erect position.",
      "Lower the bar by gradually reducing the muscular tension of the arms to allow a controlled descent of the bar to the thighs. Inhale during this movement.",
      "Simultaneously flex the hips and knees to cushion the impact of the bar on the thighs.",
      "Squat down with the elbows fully extended until the bar touches the floor.",
      "Start over at Phase 1 and repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "power-snatch",
    "name": "Power Snatch",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "lower-back",
      "quads",
      "side-delts",
      "traps",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "advanced",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Begin with a loaded barbell on the floor. The bar should be close to or touching the shins, and a wide grip should be taken on the bar. The feet should be directly below the hips, with the feet turned out as needed. Lower the hips, with the chest up and the head looking forward. The shoulders should be just in front of the bar. This will be the starting position.",
      "Begin the first pull by driving through the front of the heels, raising the bar from the ground. The back angle should stay the same until the bar passes the knees.",
      "Transition into the second pull by extending through the hips knees and ankles, driving the bar up as quickly as possible. The bar should be close to the body. At peak extension, shrug the shoulders and allow the elbows to flex to the side.",
      "As you move your feet into the receiving position, a slightly wider position, pull yourself below the bar as you elevate the bar overhead. The bar should be received in a partial squat. Continue raising the bar to the overhead position, receiving the bar locked out overhead.",
      "Return to a standing position with the weight over head."
    ]
  },
  {
    "id": "preacher-curl",
    "name": "Preacher Curl",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "preacher-bench"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "To perform this movement you will need a preacher bench and an E-Z bar. Grab the E-Z curl bar at the close inner handle (either have someone hand you the bar which is preferable or grab the bar from the front bar rest provided by most preacher benches). The palm of your hands should be facing forward and they should be slightly tilted inwards due to the shape of the bar.",
      "With the upper arms positioned against the preacher bench pad and the chest against it, hold the E-Z Curl Bar at shoulder length. This will be your starting position.",
      "As you breathe in, slowly lower the bar until your upper arm is extended and the biceps is fully stretched.",
      "As you exhale, use the biceps to curl the weight up until your biceps is fully contracted and the bar is at shoulder height. Squeeze the biceps hard and hold this position for a second.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "pullups",
    "name": "Pullups",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "upper-back"
    ],
    "equipment": [
      "pull-up-bar"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Grab the pull-up bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than your shoulder width. For a medium grip, your hands need to be spaced out at a distance equal to your shoulder width and for a close grip at a distance smaller than your shoulder width.",
      "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
      "Pull your torso up until the bar touches your upper chest by drawing the shoulders and the upper arms down and back. Exhale as you perform this portion of the movement. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. The upper torso should remain stationary as it moves through space and only the arms should move. The forearms should do no other work other than hold the bar.",
      "After a second on the contracted position, start to inhale and slowly lower your torso back to the starting position when your arms are fully extended and the lats are fully stretched.",
      "Repeat this motion for the prescribed amount of repetitions."
    ]
  },
  {
    "id": "push-press",
    "name": "Push Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "quads",
      "triceps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "advanced",
    "force": "push",
    "mechanic": "compound",
    "instructions": []
  },
  {
    "id": "pushups",
    "name": "Pushups",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "bodyweight"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Lie on the floor face down and place your hands about 36 inches apart while holding your torso up at arms length.",
      "Next, lower yourself downward until your chest almost touches the floor as you inhale.",
      "Now breathe out and press your upper body back up to the starting position while squeezing your chest.",
      "After a brief pause at the top contracted position, you can begin to lower yourself downward again for as many repetitions as needed."
    ]
  },
  {
    "id": "reverse-hyperextension",
    "name": "Reverse Hyperextension",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes"
    ],
    "equipment": [
      "back-extension-bench"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Place your feet between the pads after loading an appropriate weight. Lay on the top pad, allowing your hips to hang off the back, while grasping the handles to hold your position.",
      "To begin the movement, flex the hips, pulling the legs forward.",
      "Reverse the motion by extending the hips, kicking the leg back. It is very important not to over-extend the hip on this movement, stopping short of your full range of motion.",
      "Return by again flexing the hip, pulling the carriage forward as far as you can.",
      "Repeat for the desired number of repetitions."
    ]
  },
  {
    "id": "ring-dips",
    "name": "Ring Dips",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [
      "chest",
      "side-delts"
    ],
    "equipment": [
      "dip-bar"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Grip a ring in each hand, and then take a small jump to help you get into the starting position with your arms locked out.",
      "Begin by flexing the elbow, lowering your body until your arms break 90 degrees. Avoid swinging, and maintain good posture throughout the descent.",
      "Reverse the motion by extending the elbow, pushing yourself back up into the starting position.",
      "Repeat for the desired number of repetitions."
    ]
  },
  {
    "id": "romanian-deadlift",
    "name": "Romanian Deadlift",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "lower-back"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Put a barbell in front of you on the ground and grab it using a pronated (palms facing down) grip that a little wider than shoulder width. Tip: Depending on the weight used, you may need wrist wraps to perform the exercise and also a raised platform in order to allow for better range of motion.",
      "Bend the knees slightly and keep the shins vertical, hips back and back straight. This will be your starting position.",
      "Keeping your back and arms completely straight at all times, use your hips to lift the bar as you exhale. Tip: The movement should not be fast but steady and under control.",
      "Once you are standing completely straight up, lower the bar by pushing the hips back, only slightly bending the knees, unlike when squatting. Tip: Take a deep breath at the start of the movement and keep your chest up. Hold your breath as you lower and exhale as you complete the movement.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "rowing-stationary",
    "name": "Rowing, Stationary",
    "aliases": [],
    "category": "cardio",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "biceps",
      "calves",
      "glutes",
      "hamstrings",
      "lower-back",
      "upper-back"
    ],
    "equipment": [
      "machines"
    ],
    "level": "intermediate",
    "force": "static",
    "mechanic": "isolation",
    "instructions": [
      "To begin, seat yourself on the rower. Make sure that your heels are resting comfortably against the base of the foot pedals and that the straps are secured. Select the program that you wish to use, if applicable. Sit up straight and bend forward at the hips.",
      "There are three phases of movement when using a rower. The first phase is when you come forward on the rower. Your knees are bent and against your chest. Your upper body is leaning slightly forward while still maintaining good posture. Next, push against the foot pedals and extend your legs while bringing your hands to your upper abdominal area, squeezing your shoulders back as you do so. To avoid straining your back, use primarily your leg and hip muscles.",
      "The recovery phase simply involves straightening your arms, bending the knees, and bringing your body forward again as you transition back into the first phase."
    ]
  },
  {
    "id": "seated-calf-raise",
    "name": "Seated Calf Raise",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "calves"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "calf-raise-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Sit on the machine and place your toes on the lower portion of the platform provided with the heels extending off. Choose the toe positioning of your choice (forward, in, or out) as per the beginning of this chapter.",
      "Place your lower thighs under the lever pad, which will need to be adjusted according to the height of your thighs. Now place your hands on top of the lever pad in order to prevent it from slipping forward.",
      "Lift the lever slightly by pushing your heels up and release the safety bar. This will be your starting position.",
      "Slowly lower your heels by bending at the ankles until the calves are fully stretched. Inhale as you perform this movement.",
      "Raise the heels by extending the ankles as high as possible as you contract the calves and breathe out. Hold the top contraction for a second.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "seated-leg-curl",
    "name": "Seated Leg Curl",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "leg-curl"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Adjust the machine lever to fit your height and sit on the machine with your back against the back support pad.",
      "Place the back of lower leg on top of padded lever (just a few inches under the calves) and secure the lap pad against your thighs, just above the knees. Then grasp the side handles on the machine as you point your toes straight (or you can also use any of the other two stances) and ensure that the legs are fully straight right in front of you. This will be your starting position.",
      "As you exhale, pull the machine lever as far as possible to the back of your thighs by flexing at the knees. Keep your torso stationary at all times. Hold the contracted position for a second.",
      "Slowly return to the starting position as you breathe in.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "sit-up",
    "name": "Sit-Up",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "bodyweight"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Lie down on the floor placing your feet either under something that will not move or by having a partner hold them. Your legs should be bent at the knees.",
      "Place your hands behind your head and lock them together by clasping your fingers. This is the starting position.",
      "Elevate your upper body so that it creates an imaginary V-shape with your thighs. Breathe out when performing this part of the exercise.",
      "Once you feel the contraction for a second, lower your upper body back down to the starting position while inhaling.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-behind-the-back-shrug",
    "name": "Smith Machine Behind the Back Shrug",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [
      "side-delts"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "With the bar at thigh level, load an appropriate weight.",
      "Stand with the bar behind you, taking a shoulder-width, pronated grip on the bar and unhook the weight. You should be standing up straight with your head and chest up and your arms extended. This will be your starting position.",
      "Initiate the movement by shrugging your shoulders straight up. Do not flex the arms or wrist during the movement.",
      "After a brief pause return the weight to the starting position.",
      "Repeat for the desired number of repetitions before engaging the hooks to rack the weight."
    ]
  },
  {
    "id": "smith-machine-bench-press",
    "name": "Smith Machine Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Place a flat bench underneath the smith machine. Now place the barbell at a height that you can reach when lying down and your arms are almost fully extended. Once the weight you need is selected, lie down on the flat bench. Using a pronated grip that is wider than shoulder width, unlock the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
      "As you breathe in, come down slowly until you feel the bar on your middle chest.",
      "After a second pause, bring the bar back to the starting position as you breathe out and push the bar using your chest muscles. Lock your arms in the contracted position, hold for a second and then start coming down slowly again. Tip: It should take at least twice as long to go down than to come up.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, lock the bar back in the rack."
    ]
  },
  {
    "id": "smith-machine-bent-over-row",
    "name": "Smith Machine Bent Over Row",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "upper-back"
    ],
    "secondaryMuscles": [
      "biceps",
      "lats",
      "side-delts"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Set the barbell attached to the smith machine to a height that is about 2 inches below your knees.",
      "Bend your knees slightly and bring your torso forward, by bending at the waist, while keeping the back straight until it is almost parallel to the floor. Tip: Make sure that you keep the head up.",
      "Now grasp the barbell using an overhand (pronated) grip and unlock it from the smith machine rack. Then let it hang directly in front of you as your arms hang extended perpendicular to the floor and your torso. This is your starting position.",
      "While keeping the torso stationary, lift the barbell as you breathe out, keeping the elbows close to the body and not doing any force with the forearm other than holding the weights. On the top contracted position, squeeze the back muscles and hold for a second.",
      "Slowly lower the weight again to the starting position as you inhale.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-calf-raise",
    "name": "Smith Machine Calf Raise",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "calves"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Place a block or weight plate below the bar on the Smith machine. Set the bar to a position that best matches your height. Once the correct height is chosen and the bar is loaded, step onto the plates with the balls of your feet and place the bar on the back of your shoulders.",
      "Take the bar with both hands facing forward. Rotate the bar to unrack it. This will be your starting position.",
      "Raise your heels as high as possible by pushing off of the balls of your feet, flexing your calf at the top of the contraction. Your knees should remain extended. Hold the contracted position for a second before you start to go back down.",
      "Return slowly to the starting position as you breathe in while lowering your heels.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-close-grip-bench-press",
    "name": "Smith Machine Close-Grip Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [
      "chest",
      "side-delts"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Place a flat bench underneath the smith machine. Place the barbell at a height that you can reach when lying down and your arms are almost fully extended. Once the weight you need is selected, lie down on the flat bench. Using a close and pronated grip (palms facing forward) that is around shoulder width, unlock the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
      "As you breathe in, come down slowly until you feel the bar on your middle chest. Tip: Make sure that as opposed to a regular bench press, you keep the elbows close to the torso at all times in order to maximize triceps involvement.",
      "After a second pause, bring the bar back to the starting position as you breathe out and push the bar using your triceps muscles. Lock your arms in the contracted position, hold for a second and then start coming down slowly again. Tip: It should take at least twice as long to go down than to come up.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, lock the bar back in the rack."
    ]
  },
  {
    "id": "smith-machine-decline-press",
    "name": "Smith Machine Decline Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "static",
    "mechanic": "compound",
    "instructions": [
      "Position a decline bench in the rack so that the bar will be above your chest. Load an appropriate weight and take your place on the bench.",
      "Rotate the bar to unhook it from the rack and fully extend your arms. Your back should be slightly arched and your shoulder blades retracted. This will be your starting position.",
      "Begin the movement by flexing your arms, lowering the bar to your chest.",
      "Pause briefly, and then extend your arms to push the weight back to the starting position.",
      "After completing the desired number of repetitions, rotate the bar to rack the weight."
    ]
  },
  {
    "id": "smith-machine-hang-power-clean",
    "name": "Smith Machine Hang Power Clean",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "glutes",
      "lower-back",
      "quads",
      "side-delts",
      "traps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Position the bar at knee height and load it to an appropriate weight.",
      "Take a pronated grip on the bar outside of shoulder width and unhook the bar from the machine. Your arms should be fully extended with your head and chest up. Your elbows should be pointed out with your shoulders back and down. Your hips should be back, loading the tension into the hamstrings. This will be your starting position.",
      "Initate the movement by forcefully extending the hips and knees, accelerating into the bar. Ensure that you keep your arms straight during this part of the motion.",
      "Upon full extension, rebend the hips and knees to lower your receiving position.",
      "Allow the arms to flex at this point, rotating the elbows around the bar to receive it on your shoulders.",
      "Extend through the hips and knees to come to a standing position with the bar racked on your shoulders to complete the movement."
    ]
  },
  {
    "id": "smith-machine-hip-raise",
    "name": "Smith Machine Hip Raise",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Position a bench in the rack and load the bar to an appropriate weight. Lie down on the bench, placing the bottom of your feet against the bar. Unlock the bar and extend your legs. You may need to use your hands to assist you. For added stability grasp the sides of the Smith Machine. This will be your starting position.",
      "Initiate the movement by rotating your pelvis, flexing your spine to raise your hips off of the bench. Maintain a slight bend in the knees throughout the motion.",
      "After a brief pause, return the hips to the bench.",
      "Repeat for the desired number of repetitions."
    ]
  },
  {
    "id": "smith-machine-incline-bench-press",
    "name": "Smith Machine Incline Bench Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "side-delts",
      "triceps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Place an incline bench underneath the smith machine. Place the barbell at a height that you can reach when lying down and your arms are almost fully extended. Once the weight you need is selected, lie down on the incline bench and make sure your upper chest is aligned with the barbell. Using a pronated grip (palms facing forward) that is wider than shoulder width, unlock the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
      "As you breathe in, come down slowly until you feel the bar on your upper chest.",
      "After a second pause, bring the bar back to the starting position as you breathe out and push the bar using your chest muscles. Lock your arms in the contracted position, hold for a second and then start coming down slowly again. Tip: It should take at least twice as long to go down than to come up.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, place the bar back in the rack."
    ]
  },
  {
    "id": "smith-machine-leg-press",
    "name": "Smith Machine Leg Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "Position a Smith machine bar a couple feet off of the ground. Ensure that it is resting on the safeties. After loading the bar to an appropriate weight, lie underneath the bar. Place the middle of your feet on the bar, tucking your knees to your chest. This will be your starting position.",
      "Begin the movement by driving through your feet to move the bar upward, extending the hips and knees. Do not lock out your knees.",
      "At the top of the motion, pause briefly before returning to the starting position."
    ]
  },
  {
    "id": "smith-machine-one-arm-upright-row",
    "name": "Smith Machine One-Arm Upright Row",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "biceps",
      "traps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "With the bar at thigh level, load an appropriate weight.",
      "Take a wide grip on the bar and unhook the weight, removing your off hand from the bar. Your arm should be extended as you stand up straight with your head and chest up. This will be your starting position.",
      "Begin the movement by flexing the elbow, raising the upper arm with the elbow pointed out. Continue until your upper arm is parallel to the floor.",
      "After a brief pause, return the weight to the starting position.",
      "Repeat for the desired number of repetitions before engaging the hooks to rack the weight."
    ]
  },
  {
    "id": "smith-machine-overhead-shoulder-press",
    "name": "Smith Machine Overhead Shoulder Press",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "side-delts"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "To begin, place a flat bench (or preferably one with back support) underneath a smith machine. Position the barbell at a height so that when seated on the flat bench, the arms must be almost fully extended to reach the barbell.",
      "Once you have the correct height, sit slightly in behind the barbell so that there is an imaginary straight line from the tip of your nose to the barbell. Your feet should be stationary. Grab the barbell with the palms facing forward, unlock it and lift it up so that your arms are fully extended. This is the starting position.",
      "Slowly begin to lower the barbell until it is level with your chin while inhaling.",
      "Then lift the barbell back to the starting position using your shoulders while exhaling.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-pistol-squat",
    "name": "Smith Machine Pistol Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "intermediate",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "To begin, first set the bar to a position that best matches your height. Step under it and position the bar across the back of your shoulders.",
      "Take the bar with your hands facing forward, unlock it and lift it off the rack by extending your legs. 3",
      "Move one foot forward about 12 inches in front of the bar. Extend the other leg out in front of you, holding it off the ground. Look forward at all times and maintain a neutral or slightly arched spine. This will be your starting position.",
      "Maintaining good posture, lower yourself by flexing the knee and hip, going down as far as flexibility allows.",
      "Pause briefly at the bottom and then return to the starting position by driving through the heel of your foot, extending the knee and hip."
    ]
  },
  {
    "id": "smith-machine-reverse-calf-raises",
    "name": "Smith Machine Reverse Calf Raises",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "calves"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Adjust the barbell on the smith machine to fit your height and align a raised platform right under the bar.",
      "Stand on the platform with the heels of your feet secured on top of it with the balls of your feet extending off it. Position your toes facing forward with a shoulder width stance.",
      "Now, place your shoulders under the barbell while maintaining the foot positioning described and push the barbell up by extending your hips and knees until your torso is standing erect. The knees should be kept with a slight bend; never locked. This will be your starting position. Tip: The barbell on your back is only for balance purposes.",
      "Raise the balls of your feet as you breathe out by extending your toes as high as possible and flexing your calf. Ensure that the knee is kept stationary at all times. There should be no bending at any time. Hold the contracted position for a second before you start to go back down.",
      "Slowly go back down to the starting position as you breathe in by lowering the balls of your feet and toes.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-squat",
    "name": "Smith Machine Squat",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "compound",
    "instructions": [
      "To begin, first set the bar on the height that best matches your height. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
      "Hold on to the bar using both arms at each side (palms facing forward), unlock it and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
      "Position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times and also maintain a straight back. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance which targets overall development; however you can choose any of the three stances discussed in the foot stances section).",
      "Begin to slowly lower the bar by bending the knees as you maintain a straight posture with the head up. Continue down until the angle between the upper leg and the calves becomes slightly less than 90-degrees (which is the point in which the upper legs are below parallel to the floor). Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-stiff-legged-deadlift",
    "name": "Smith Machine Stiff-Legged Deadlift",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "glutes",
      "lower-back"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "To begin, set the bar on the smith machine to a height that is around the middle of your thighs. Once the correct height is chosen and the bar is loaded, grasp the bar using a pronated (palms forward) grip that is shoulder width apart. You may need some wrist wraps if using a significant amount of weight.",
      "Lift the bar up by fully extending your arms while keeping your back straight. Stand with your torso straight and your legs spaced using a shoulder width or narrower stance. The knees should be slightly bent. This is your starting position.",
      "Keeping the knees stationary, lower the barbell to over the top of your feet by bending at the waist while keeping your back straight. Keep moving forward as if you were going to pick something from the floor until you feel a stretch on the hamstrings. Exhale as you perform this movement",
      "Start bringing your torso up straight again as soon as you feel the hamstrings stretch by extending your hips and waist until you are back at the starting position. Inhale as you perform this movement.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "smith-machine-upright-row",
    "name": "Smith Machine Upright Row",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [
      "biceps",
      "upper-back",
      "side-delts"
    ],
    "equipment": [
      "smith-machine"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "To begin, set the bar on the smith machine to a height that is around the middle of your thighs. Once the correct height is chosen and the bar is loaded, grasp the bar using a pronated (palms forward) grip that is shoulder width apart. You may need some wrist wraps if using a significant amount of weight.",
      "Lift the barbell up and fully extend your arms with your back straight. There should be a slight bend at the elbows. This is the starting position.",
      "Use your side shoulders to lift the bar as you exhale. The bar should be close to the body as you move it up. Continue to lift it until it nearly touches your chin. Tip: Your elbows should drive the motion. As you lift the bar, your elbows should always be higher than your forearms. Also, keep your torso stationary and pause for a second at the top of the movement.",
      "Lower the bar back down slowly to the starting position. Inhale as you perform this portion of the movement.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "standing-leg-curl",
    "name": "Standing Leg Curl",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "leg-curl"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "isolation",
    "instructions": [
      "Adjust the machine lever to fit your height and lie with your torso bent at the waist facing forward around 30-45 degrees (since an angled position is more favorable for hamstrings recruitment) with the pad of the lever on the back of your right leg (just a few inches under the calves) and the front of the right leg on top of the machine pad.",
      "Keeping the torso bent forward, ensure your leg is fully stretched and grab the side handles of the machine. Position your toes straight. This will be your starting position.",
      "As you exhale, curl your right leg up as far as possible without lifting the upper leg from the pad. Once you hit the fully contracted position, hold it for a second.",
      "As you inhale, bring the legs back to the initial position. Repeat for the recommended amount of repetitions.",
      "Perform the same exercise now for the left leg."
    ]
  },
  {
    "id": "sumo-deadlift",
    "name": "Sumo Deadlift",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "adductors",
      "forearms",
      "glutes",
      "lower-back",
      "upper-back",
      "quads",
      "traps"
    ],
    "equipment": [
      "barbell"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Begin with a bar loaded on the ground. Approach the bar so that the bar intersects the middle of the feet. The feet should be set very wide, near the collars. Bend at the hips to grip the bar. The arms should be directly below the shoulders, inside the legs, and you can use a pronated grip, a mixed grip, or hook grip. Relax the shoulders, which in effect lengthens your arms.",
      "Take a breath, and then lower your hips, looking forward with your head with your chest up. Drive through the floor, spreading your feet apart, with your weight on the back half of your feet. Extend through the hips and knees.",
      "As the bar passes through the knees, lean back and drive the hips into the bar, pulling your shoulder blades together.",
      "Return the weight to the ground by bending at the hips and controlling the weight on the way down."
    ]
  },
  {
    "id": "trap-bar-deadlift",
    "name": "Trap Bar Deadlift",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipment": [
      "trap-bar"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "For this exercise load a trap bar, also known as a hex bar, to an appropriate weight resting on the ground. Stand in the center of the apparatus and grasp both handles.",
      "Lower your hips, look forward with your head and keep your chest up.",
      "Begin the movement by driving through the heels and extend your hips and knees. Avoid rounding your back at all times.",
      "At the completion of the movement, lower the weight back to the ground under control."
    ]
  },
  {
    "id": "triceps-pushdown-rope-attachment",
    "name": "Triceps Pushdown - Rope Attachment",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "equipment": [
      "cables"
    ],
    "level": "beginner",
    "force": "push",
    "mechanic": "isolation",
    "instructions": [
      "Attach a rope attachment to a high pulley and grab with a neutral grip (palms facing each other).",
      "Standing upright with the torso straight and a very small inclination forward, bring the upper arms close to your body and perpendicular to the floor. The forearms should be pointing up towards the pulley as they hold the rope with the palms facing each other. This is your starting position.",
      "Using the triceps, bring the rope down as you bring each side of the rope to the side of your thighs. At the end of the movement the arms are fully extended and perpendicular to the floor. The upper arms should always remain stationary next to your torso and only the forearms should move. Exhale as you perform this movement.",
      "After holding for a second, at the contracted position, bring the rope slowly up to the starting point. Breathe in as you perform this step.",
      "Repeat for the recommended amount of repetitions."
    ]
  },
  {
    "id": "v-bar-pulldown",
    "name": "V-Bar Pulldown",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "upper-back",
      "side-delts"
    ],
    "equipment": [
      "lat-pulldown"
    ],
    "level": "intermediate",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Sit down on a pull-down machine with a V-Bar attached to the top pulley.",
      "Adjust the knee pad of the machine to fit your height. These pads will prevent your body from being raised by the resistance attached to the bar.",
      "Grab the V-bar with the palms facing each other (a neutral grip). Stick your chest out and lean yourself back slightly (around 30-degrees) in order to better engage the lats. This will be your starting position.",
      "Using your lats, pull the bar down as you squeeze your shoulder blades. Continue until your chest nearly touches the V-bar. Exhale as you execute this motion. Tip: Keep the torso stationary throughout the movement.",
      "After a second hold on the contracted position, slowly bring the bar back to the starting position as you breathe in.",
      "Repeat for the prescribed number of repetitions."
    ]
  },
  {
    "id": "wide-grip-lat-pulldown",
    "name": "Wide-Grip Lat Pulldown",
    "aliases": [],
    "category": "strength",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "upper-back",
      "side-delts"
    ],
    "equipment": [
      "lat-pulldown"
    ],
    "level": "beginner",
    "force": "pull",
    "mechanic": "compound",
    "instructions": [
      "Sit down on a pull-down machine with a wide bar attached to the top pulley. Make sure that you adjust the knee pad of the machine to fit your height. These pads will prevent your body from being raised by the resistance attached to the bar.",
      "Grab the bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than shoulder width. For a medium grip, your hands need to be spaced out at a distance equal to your shoulder width and for a close grip at a distance smaller than your shoulder width.",
      "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
      "As you breathe out, bring the bar down until it touches your upper chest by drawing the shoulders and the upper arms down and back. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. The upper torso should remain stationary and only the arms should move. The forearms should do no other work except for holding the bar; therefore do not try to pull down the bar using the forearms.",
      "After a second at the contracted position squeezing your shoulder blades together, slowly raise the bar back to the starting position when your arms are fully extended and the lats are fully stretched. Inhale during this portion of the movement.",
      "Repeat this motion for the prescribed amount of repetitions."
    ]
  }
];
