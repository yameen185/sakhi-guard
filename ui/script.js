const STORAGE_KEYS = {
  accounts: "safeher.accounts",
  currentUser: "safeher.currentUser",
  theme: "safeher.theme",
};

const featureOrder = ["strength", "mobility", "selfProtection", "macro"];

const strengthFeature = {
  label: "Strength",
  home: {
    eyebrow: "Strength",
    title: "Build steady full-body confidence",
    description:
      "Short, repeatable routines that help you feel stronger in daily life and more grounded in your body.",
    items: [
      "Choose simple exercises you can repeat consistently through the week.",
      "Focus on form first, then build your sets and reps gradually.",
      "Train your lower body and core to feel stronger in daily movement.",
    ],
  },
  page: {
    eyebrow: "Strength Sessions",
    title: "Choose your exercise",
    description:
      "Pick one exercise to see the focus, sets, and easy coaching points for today.",
    selectorLabel: "Exercises",
    options: [
      {
        id: "squats",
        name: "Squats",
        focus: "Legs and core",
        plan: "3 sets x 12 reps",
        description:
          "A strong foundation movement that builds balance, leg strength, and body control.",
        steps: [
          "Stand with feet just wider than hip-width and keep your chest tall.",
          "Lower down as if sitting into a chair while keeping your knees in line with your toes.",
          "Press through your heels to return to standing with control.",
        ],
        tip: "Move slowly on the way down so your hips and knees stay steady.",
      },
      {
        id: "gluteBridge",
        name: "Glute Bridges",
        focus: "Glutes and hips",
        plan: "3 sets x 15 reps",
        description:
          "A gentle but effective exercise for hip strength and support through the lower back.",
        steps: [
          "Lie on your back with knees bent and feet flat on the floor.",
          "Lift your hips until your body forms a straight line from shoulders to knees.",
          "Pause for one breath, then lower down with control.",
        ],
        tip: "Squeeze your glutes at the top instead of pushing through your lower back.",
      },
      {
        id: "wallPushUps",
        name: "Wall Push-Ups",
        focus: "Chest, shoulders, and arms",
        plan: "3 sets x 10 reps",
        description:
          "A beginner-friendly upper-body movement that builds pushing strength and confidence.",
        steps: [
          "Stand facing a wall with your palms placed slightly wider than your shoulders.",
          "Bend your elbows and bring your chest toward the wall in one line.",
          "Push the wall away and return to your start position.",
        ],
        tip: "Keep your body straight from head to heels as you press.",
      },
      {
        id: "reverseLunges",
        name: "Reverse Lunges",
        focus: "Balance and lower body",
        plan: "2 sets x 8 reps each side",
        description:
          "A steady single-leg movement that supports coordination and everyday strength.",
        steps: [
          "Stand tall and step one foot back into a split stance.",
          "Lower both knees until your front thigh starts to work without leaning forward.",
          "Press through your front foot to return to standing and switch sides.",
        ],
        tip: "Keep your front knee stacked above your ankle for better balance.",
      },
    ],
  },
};

const mobilityFeature = {
  label: "Mobility",
  home: {
    eyebrow: "Mobility",
    title: "Create ease in the way you move",
    description:
      "Gentle mobility work can reduce stiffness, improve daily comfort, and support safer movement patterns.",
    items: [
      "Work through your shoulders, hips, and ankles to feel more open.",
      "Pair stretches with steady breathing so your body relaxes into the movement.",
      "Use small daily sessions to stay consistent without overdoing it.",
    ],
  },
  page: {
    eyebrow: "Mobility Flow",
    title: "Choose your stretch",
    description:
      "Select a stretch to see the best position, hold time, and what area it helps most.",
    selectorLabel: "Stretches",
    options: [
      {
        id: "catCow",
        name: "Cat-Cow Stretch",
        focus: "Spine and breathing",
        plan: "8 slow rounds",
        description:
          "A smooth spinal movement that wakes up the back and helps release tension.",
        steps: [
          "Start on your hands and knees with your wrists below your shoulders.",
          "Lift your chest and tailbone gently as you inhale.",
          "Round your back softly as you exhale and tuck your chin.",
        ],
        tip: "Let your breath set the pace instead of rushing the movement.",
      },
      {
        id: "hipOpener",
        name: "Hip Opener",
        focus: "Hips and lower body",
        plan: "30 seconds each side",
        description:
          "A grounded stretch that helps reduce hip tightness from long periods of sitting.",
        steps: [
          "Step one foot forward into a gentle lunge with the back knee down.",
          "Shift your hips forward slowly until you feel a stretch through the front of the hip.",
          "Hold with steady breathing, then switch sides.",
        ],
        tip: "Keep your torso tall so the stretch stays in the hip instead of the lower back.",
      },
      {
        id: "shoulderReach",
        name: "Shoulder Reach",
        focus: "Shoulders and chest",
        plan: "10 controlled reps each side",
        description:
          "A simple opener that helps with posture and daily upper-body mobility.",
        steps: [
          "Stand tall and lift one arm across your body at shoulder height.",
          "Use the other hand to guide the arm closer without forcing it.",
          "Release, then sweep the arm open again and repeat.",
        ],
        tip: "Keep your neck soft and your shoulders away from your ears.",
      },
      {
        id: "calfStretch",
        name: "Calf Stretch",
        focus: "Ankles and calves",
        plan: "25 seconds each side",
        description:
          "A lower-leg stretch that supports walking comfort, balance, and ankle range.",
        steps: [
          "Place your hands on a wall and step one foot back.",
          "Keep the back heel down while bending the front knee slightly.",
          "Lean forward until you feel the stretch in the back calf.",
        ],
        tip: "Press evenly through the back foot to keep the calf fully engaged.",
      },
    ],
  },
};

const selfProtectionFeature = {
  label: "Self-Protection",
  home: {
    eyebrow: "Self-Protection",
    title: "Sharpen awareness and response habits",
    description:
      "Personal safety is not only physical. Awareness, quick decisions, and confident boundaries all matter.",
    items: [
      "Practice one reliable movement at a time instead of learning too many at once.",
      "Keep your stance balanced so you can move away quickly if needed.",
      "Use voice, awareness, and distance as part of your protection plan.",
    ],
  },
  page: {
    eyebrow: "Self-Protection Practice",
    title: "Choose your move",
    description:
      "Select a move to see its purpose and the safest way to practice it slowly.",
    selectorLabel: "Moves",
    options: [
      {
        id: "readyStance",
        name: "Ready Stance",
        focus: "Balance and awareness",
        plan: "30 seconds x 3 holds",
        description:
          "A stable stance that helps you stay alert, grounded, and ready to move quickly.",
        steps: [
          "Stand with one foot slightly in front of the other and knees soft.",
          "Lift your hands in front of your chest in a calm, protective position.",
          "Keep your eyes up and your weight centered on both feet.",
        ],
        tip: "Your goal is balance and space, not tension through your whole body.",
      },
      {
        id: "palmStrike",
        name: "Palm Strike",
        focus: "Quick forward power",
        plan: "2 sets x 8 reps each side",
        description:
          "A simple, safer striking motion practiced slowly to build confidence and direction.",
        steps: [
          "Start in your ready stance with one hand near your chest.",
          "Drive the heel of your palm forward in a straight line while bracing your core.",
          "Return quickly to your guard position after each strike.",
        ],
        tip: "Practice the line of the movement first before adding any speed.",
      },
      {
        id: "wristRelease",
        name: "Wrist Release",
        focus: "Escape from a grab",
        plan: "5 controlled rounds each side",
        description:
          "A basic release pattern that teaches you to turn toward the weakest part of a grip.",
        steps: [
          "Imagine your wrist is being held and identify the gap between the thumb and fingers.",
          "Rotate your wrist toward that opening instead of pulling straight back.",
          "Step away as you release to create distance immediately.",
        ],
        tip: "The step back is just as important as the release itself.",
      },
      {
        id: "kneeDrive",
        name: "Knee Drive",
        focus: "Close-range response",
        plan: "2 sets x 6 reps each side",
        description:
          "A compact movement practiced with control to build power from a stable base.",
        steps: [
          "Hold a strong posture with your hands up and your core braced.",
          "Drive one knee upward while staying tall through your chest.",
          "Place the foot back down under control before repeating.",
        ],
        tip: "Reset your balance after every rep so the movement stays sharp and safe.",
      },
    ],
  },
};

const macroFeature = {
  label: "Macro",
  home: {
    eyebrow: "Macro",
    title: "Estimate protein, calcium, and iron",
    description:
      "Use your weight and the food you ate today to get a simple nutrition estimate.",
    items: [
      "Protein targets scale with your weight to support recovery and strength.",
      "Calcium and iron are shown alongside protein to support daily wellbeing.",
      "Use the calculator as a guide, not a strict medical or clinical reading.",
    ],
  },
  page: {
    eyebrow: "Macro Estimate",
    title: "Calculate your daily intake",
    description:
      "Enter your weight and how many servings you ate today to estimate protein, calcium, and iron.",
    foods: [
      {
        key: "milk",
        name: "Milk",
        portion: "1 glass (250 ml)",
        protein: 8,
        calcium: 300,
        iron: 0.1,
      },
      {
        key: "curd",
        name: "Curd or yogurt",
        portion: "1 bowl (200 g)",
        protein: 7,
        calcium: 250,
        iron: 0.2,
      },
      {
        key: "eggs",
        name: "Eggs",
        portion: "1 egg",
        protein: 6,
        calcium: 28,
        iron: 0.9,
      },
      {
        key: "paneer",
        name: "Paneer",
        portion: "1 serving (100 g)",
        protein: 18,
        calcium: 200,
        iron: 0.3,
      },
      {
        key: "chickpeas",
        name: "Chickpeas",
        portion: "1 bowl cooked",
        protein: 9,
        calcium: 80,
        iron: 2.9,
      },
      {
        key: "spinach",
        name: "Spinach",
        portion: "1 cup cooked",
        protein: 5,
        calcium: 245,
        iron: 6.4,
      },
    ],
  },
};

const featureContent = {
  strength: strengthFeature,
  mobility: mobilityFeature,
  selfProtection: selfProtectionFeature,
  macro: macroFeature,
};

const defaultSelections = {
  strength: "squats",
  mobility: "catCow",
  selfProtection: "readyStance",
};

const authView = document.getElementById("auth-view");
const dashboardView = document.getElementById("dashboard-view");
const dashboardHome = document.getElementById("dashboard-home");
const featurePage = document.getElementById("feature-page");
const signInForm = document.getElementById("sign-in-form");
const signUpForm = document.getElementById("sign-up-form");
const tabButtons = Array.from(document.querySelectorAll(".tab-button"));
const featureButtons = Array.from(document.querySelectorAll(".feature-button"));
const detailEyebrow = document.getElementById("detail-eyebrow");
const detailTitle = document.getElementById("detail-title");
const detailDescription = document.getElementById("detail-description");
const detailList = document.getElementById("detail-list");
const featurePageEyebrow = document.getElementById("feature-page-eyebrow");
const featurePageTitle = document.getElementById("feature-page-title");
const featurePageDescription = document.getElementById("feature-page-description");
const featureSwitcher = document.getElementById("feature-switcher");
const backHomeButton = document.getElementById("back-home-button");
const movementWorkspace = document.getElementById("movement-workspace");
const selectorEyebrow = document.getElementById("selector-eyebrow");
const selectorList = document.getElementById("selector-list");
const cameraStage = document.getElementById("camera-stage");
const cameraPreview = document.getElementById("camera-preview");
const cameraPlaceholder = document.getElementById("camera-placeholder");
const cameraStatus = document.getElementById("camera-status");
const cameraRecordingBadge = document.getElementById("camera-recording-badge");
const cameraFullscreenButton = document.getElementById("camera-fullscreen-button");
const cameraToggleButton = document.getElementById("camera-toggle-button");
const cameraRecordButton = document.getElementById("camera-record-button");
const macroWorkspace = document.getElementById("macro-workspace");
const macroForm = document.getElementById("macro-form");
const macroWeightInput = document.getElementById("macro-weight");
const macroFoodGrid = document.getElementById("macro-food-grid");
const macroProteinTotal = document.getElementById("macro-protein-total");
const macroCalciumTotal = document.getElementById("macro-calcium-total");
const macroIronTotal = document.getElementById("macro-iron-total");
const macroProteinTarget = document.getElementById("macro-protein-target");
const macroCalciumTarget = document.getElementById("macro-calcium-target");
const macroIronTarget = document.getElementById("macro-iron-target");
const macroProteinFill = document.getElementById("macro-protein-fill");
const macroCalciumFill = document.getElementById("macro-calcium-fill");
const macroIronFill = document.getElementById("macro-iron-fill");
const macroSummaryText = document.getElementById("macro-summary-text");
const macroBreakdown = document.getElementById("macro-breakdown");
const menuToggle = document.getElementById("menu-toggle");
const menuDropdown = document.getElementById("menu-dropdown");
const profileButton = document.getElementById("profile-button");
const modeButton = document.getElementById("mode-button");
const logoutButton = document.getElementById("logout-button");
const profileModal = document.getElementById("profile-modal");
const closeProfileButton = document.getElementById("close-profile");
const profileNameHeading = document.getElementById("profile-name");
const profileNameValue = document.getElementById("profile-name-value");
const profileUsernameValue = document.getElementById("profile-username-value");
const profileAgeValue = document.getElementById("profile-age-value");
const profileWeightValue = document.getElementById("profile-weight-value");
const profileHeightValue = document.getElementById("profile-height-value");
const toast = document.getElementById("status-toast");

let toastTimer = null;
let activeFeature = "strength";
let currentUserProfile = null;
let cameraStream = null;
let mediaRecorder = null;
let cameraChunks = [];
let shouldSaveRecording = true;
let isCameraStarting = false;
const movementSelections = { ...defaultSelections };

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getAccounts() {
  return readStorage(STORAGE_KEYS.accounts, []);
}

function setAccounts(accounts) {
  writeStorage(STORAGE_KEYS.accounts, accounts);
}

function getCurrentUser() {
  return readStorage(STORAGE_KEYS.currentUser, null);
}

function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    return;
  }

  writeStorage(STORAGE_KEYS.currentUser, user);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");

  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function switchAuthTab(targetId) {
  tabButtons.forEach((button) => {
    const isSelected = button.dataset.target === targetId;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-selected", String(isSelected));
  });

  [signInForm, signUpForm].forEach((form) => {
    form.classList.toggle("is-visible", form.id === targetId);
  });
}

function formatAmount(value, unit, decimals = 1) {
  const roundedValue =
    decimals === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  const textValue =
    decimals === 0
      ? String(roundedValue)
      : roundedValue.toFixed(1).replace(/\.0$/, "");

  return `${textValue} ${unit}`;
}

function updateMainFeatureButtons(featureKey) {
  featureButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.feature === featureKey);
  });
}

function renderHomeFeature(featureKey) {
  const content = featureContent[featureKey]?.home;

  if (!content) {
    return;
  }

  activeFeature = featureKey;
  updateMainFeatureButtons(featureKey);
  detailEyebrow.textContent = content.eyebrow;
  detailTitle.textContent = content.title;
  detailDescription.textContent = content.description;

  const listFragment = document.createDocumentFragment();

  content.items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    listFragment.appendChild(listItem);
  });

  detailList.replaceChildren(listFragment);
}

function buildFeatureSwitcher() {
  const fragment = document.createDocumentFragment();

  featureOrder.forEach((featureKey) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "page-switch-button";
    button.dataset.pageFeature = featureKey;
    button.textContent = featureContent[featureKey].label;
    fragment.appendChild(button);
  });

  featureSwitcher.replaceChildren(fragment);
}

function updateFeatureSwitcher(featureKey) {
  const switchButtons = Array.from(
    featureSwitcher.querySelectorAll(".page-switch-button")
  );

  switchButtons.forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.pageFeature === featureKey
    );
  });
}

function updateCameraLabels() {
  const hasCamera = Boolean(cameraStream);
  const canRecord = hasCamera && typeof MediaRecorder !== "undefined";
  const isRecording = Boolean(mediaRecorder);

  cameraToggleButton.textContent = hasCamera ? "Stop Camera" : "Start Camera";
  cameraRecordButton.textContent = isRecording
    ? "Stop Recording"
    : "Start Recording";
  cameraRecordButton.disabled = !canRecord;
  cameraRecordingBadge.classList.toggle("hidden", !isRecording);
}

function setCameraMessage(message) {
  cameraStatus.textContent = message;
}

function downloadRecording(blob) {
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = downloadUrl;
  link.download = `safeher-practice-${Date.now()}.webm`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(downloadUrl);
  }, 1000);
}

function stopRecording(saveRecording = true) {
  if (!mediaRecorder) {
    return;
  }

  shouldSaveRecording = saveRecording;
  mediaRecorder.stop();
}

function stopCamera() {
  if (mediaRecorder) {
    stopRecording(true);
  }

  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => {
      track.stop();
    });
  }

  cameraStream = null;
  cameraPreview.srcObject = null;
  cameraPreview.classList.add("hidden");
  cameraPlaceholder.classList.remove("hidden");
  setCameraMessage("Camera access will let you see yourself while practicing.");
  updateCameraLabels();
}

async function startCamera() {
  if (cameraStream || isCameraStarting) {
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraMessage("This browser does not support live camera access.");
    showToast("Camera access is not supported in this browser.");
    return;
  }

  isCameraStarting = true;
  cameraToggleButton.disabled = true;
  setCameraMessage("Requesting camera access...");

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
      },
      audio: false,
    });

    cameraPreview.srcObject = cameraStream;
    cameraPreview.classList.remove("hidden");
    cameraPlaceholder.classList.add("hidden");

    if (typeof MediaRecorder === "undefined") {
      setCameraMessage("Camera preview is ready, but recording is not supported here.");
    } else {
      setCameraMessage("Camera preview is ready.");
    }
  } catch (error) {
    cameraStream = null;
    cameraPreview.srcObject = null;
    cameraPreview.classList.add("hidden");
    cameraPlaceholder.classList.remove("hidden");
    setCameraMessage("Camera access was blocked or unavailable.");
    showToast("Please allow camera access to use the live preview.");
  } finally {
    isCameraStarting = false;
    cameraToggleButton.disabled = false;
    updateCameraLabels();
  }
}

function startRecording() {
  if (!cameraStream) {
    showToast("Start the camera first.");
    return;
  }

  if (typeof MediaRecorder === "undefined") {
    showToast("Recording is not supported in this browser.");
    return;
  }

  const supportedType =
    [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ].find((type) => !MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(type)) || "";

  const recorder = supportedType
    ? new MediaRecorder(cameraStream, { mimeType: supportedType })
    : new MediaRecorder(cameraStream);

  cameraChunks = [];
  shouldSaveRecording = true;
  mediaRecorder = recorder;

  recorder.addEventListener("dataavailable", (event) => {
    if (event.data && event.data.size > 0) {
      cameraChunks.push(event.data);
    }
  });

  recorder.addEventListener("stop", () => {
    const recordingBlob = new Blob(cameraChunks, {
      type: recorder.mimeType || "video/webm",
    });

    if (shouldSaveRecording && recordingBlob.size > 0) {
      downloadRecording(recordingBlob);
      setCameraMessage("Recording saved to your downloads.");
      showToast("Recording saved.");
    } else if (!cameraStream) {
      setCameraMessage("Camera access will let you see yourself while practicing.");
    } else {
      setCameraMessage("Camera preview is ready.");
    }

    cameraChunks = [];
    mediaRecorder = null;
    updateCameraLabels();
  });

  recorder.start();
  setCameraMessage("Recording in progress.");
  updateCameraLabels();
}

async function toggleCamera() {
  if (cameraStream) {
    stopCamera();
    return;
  }

  await startCamera();
}

function toggleRecording() {
  if (mediaRecorder) {
    stopRecording(true);
    return;
  }

  startRecording();
}

async function toggleCameraFullscreen() {
  if (document.fullscreenElement === cameraStage) {
    await document.exitFullscreen();
    return;
  }

  if (cameraStage.requestFullscreen) {
    await cameraStage.requestFullscreen();
  }
}

function renderMovementOption(featureKey, optionId) {
  const page = featureContent[featureKey]?.page;

  if (!page?.options) {
    return;
  }

  const option =
    page.options.find((item) => item.id === optionId) ?? page.options[0];

  movementSelections[featureKey] = option.id;

  Array.from(selectorList.querySelectorAll(".selector-button")).forEach(
    (button) => {
      button.classList.toggle("is-active", button.dataset.optionId === option.id);
    }
  );
}

function renderMovementWorkspace(featureKey) {
  const page = featureContent[featureKey]?.page;

  if (!page?.options) {
    return;
  }

  movementWorkspace.classList.remove("hidden");
  macroWorkspace.classList.add("hidden");
  selectorEyebrow.textContent = page.selectorLabel;

  const selectedOptionId =
    movementSelections[featureKey] ?? page.options[0].id;
  const buttonFragment = document.createDocumentFragment();

  page.options.forEach((option) => {
    const button = document.createElement("button");
    const name = document.createElement("strong");
    const detail = document.createElement("span");

    button.type = "button";
    button.className = "selector-button";
    button.dataset.optionId = option.id;
    name.textContent = option.name;
    detail.textContent = option.plan;
    button.append(name, detail);
    buttonFragment.appendChild(button);
  });

  selectorList.replaceChildren(buttonFragment);
  renderMovementOption(featureKey, selectedOptionId);
  startCamera();
}

function getMacroTargets(weight, age) {
  return {
    protein: Math.max(weight * 1.2, 45),
    calcium: age && age <= 18 ? 1300 : 1000,
    iron: age && age <= 18 ? 15 : 18,
  };
}

function getProgressPercent(total, target) {
  if (!target) {
    return 0;
  }

  return Math.min(100, Math.round((total / target) * 100));
}

function renderMacroFoodFields() {
  const foods = featureContent.macro.page.foods;
  const fragment = document.createDocumentFragment();

  foods.forEach((food) => {
    const label = document.createElement("label");
    const title = document.createElement("strong");
    const portion = document.createElement("span");
    const input = document.createElement("input");
    const helper = document.createElement("small");

    label.className = "macro-food-field";
    title.textContent = food.name;
    portion.textContent = food.portion;
    input.type = "number";
    input.name = food.key;
    input.min = "0";
    input.step = "0.5";
    input.value = "0";
    input.placeholder = "0";
    helper.textContent = `Per serving: ${food.protein} g protein, ${food.calcium} mg calcium, ${food.iron} mg iron`;

    label.append(title, portion, input, helper);
    fragment.appendChild(label);
  });

  macroFoodGrid.replaceChildren(fragment);
}

function resetMacroResults() {
  macroProteinTotal.textContent = "0 g";
  macroCalciumTotal.textContent = "0 mg";
  macroIronTotal.textContent = "0 mg";
  macroProteinTarget.textContent = "Target 0 g";
  macroCalciumTarget.textContent = "Target 0 mg";
  macroIronTarget.textContent = "Target 0 mg";
  macroProteinFill.style.width = "0%";
  macroCalciumFill.style.width = "0%";
  macroIronFill.style.width = "0%";
  macroSummaryText.textContent =
    "Add your weight and servings to see your daily intake estimate.";
  macroBreakdown.replaceChildren();
}

function renderMacroResults(weight, totals, targets, consumedItems) {
  macroProteinTotal.textContent = formatAmount(totals.protein, "g");
  macroCalciumTotal.textContent = formatAmount(totals.calcium, "mg", 0);
  macroIronTotal.textContent = formatAmount(totals.iron, "mg");
  macroProteinTarget.textContent = `Target ${formatAmount(targets.protein, "g")}`;
  macroCalciumTarget.textContent = `Target ${formatAmount(
    targets.calcium,
    "mg",
    0
  )}`;
  macroIronTarget.textContent = `Target ${formatAmount(targets.iron, "mg")}`;
  macroProteinFill.style.width = `${getProgressPercent(
    totals.protein,
    targets.protein
  )}%`;
  macroCalciumFill.style.width = `${getProgressPercent(
    totals.calcium,
    targets.calcium
  )}%`;
  macroIronFill.style.width = `${getProgressPercent(totals.iron, targets.iron)}%`;

  const shortfalls = [];

  if (totals.protein < targets.protein) {
    shortfalls.push(
      `${formatAmount(targets.protein - totals.protein, "g")} more protein`
    );
  }

  if (totals.calcium < targets.calcium) {
    shortfalls.push(
      `${formatAmount(targets.calcium - totals.calcium, "mg", 0)} more calcium`
    );
  }

  if (totals.iron < targets.iron) {
    shortfalls.push(`${formatAmount(targets.iron - totals.iron, "mg")} more iron`);
  }

  if (!consumedItems.length) {
    macroSummaryText.textContent =
      "Your weight is ready. Add food servings above to calculate today's intake.";
  } else if (!shortfalls.length) {
    macroSummaryText.textContent =
      "You have reached or passed the simple daily target for protein, calcium, and iron.";
  } else {
    macroSummaryText.textContent = `To get closer to your daily target, aim for ${shortfalls.join(
      ", "
    )}.`;
  }

  const breakdownFragment = document.createDocumentFragment();

  consumedItems.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = `${item.name}: ${formatAmount(
      item.servings,
      "servings"
    )}`;
    breakdownFragment.appendChild(listItem);
  });

  macroBreakdown.replaceChildren(breakdownFragment);
}

function calculateMacroEstimate(showValidation = false) {
  const weight = Number(macroWeightInput.value);

  if (!weight || weight <= 0) {
    resetMacroResults();

    if (showValidation) {
      showToast("Please enter a valid weight to calculate your intake.");
    }

    return;
  }

  const foods = featureContent.macro.page.foods;
  const totals = {
    protein: 0,
    calcium: 0,
    iron: 0,
  };
  const consumedItems = [];

  foods.forEach((food) => {
    const servings = Number(macroForm.elements[food.key].value) || 0;

    if (servings <= 0) {
      return;
    }

    totals.protein += servings * food.protein;
    totals.calcium += servings * food.calcium;
    totals.iron += servings * food.iron;
    consumedItems.push({
      name: `${food.name} (${food.portion})`,
      servings,
    });
  });

  const targets = getMacroTargets(weight, currentUserProfile?.age);
  renderMacroResults(weight, totals, targets, consumedItems);
}

function syncMacroWeight() {
  if (!currentUserProfile) {
    return;
  }

  macroWeightInput.value = String(currentUserProfile.weight);
}

function resetMacroForm() {
  macroForm.reset();
  syncMacroWeight();
  Array.from(macroFoodGrid.querySelectorAll("input")).forEach((input) => {
    if (input.name !== "weight") {
      input.value = "0";
    }
  });
  calculateMacroEstimate();
}

function renderMacroWorkspace() {
  stopCamera();
  movementWorkspace.classList.add("hidden");
  macroWorkspace.classList.remove("hidden");
  calculateMacroEstimate();
}

function openFeaturePage(featureKey) {
  const feature = featureContent[featureKey];

  if (!feature) {
    return;
  }

  activeFeature = featureKey;
  renderHomeFeature(featureKey);
  updateFeatureSwitcher(featureKey);
  dashboardHome.classList.add("hidden");
  featurePage.classList.remove("hidden");
  featurePageEyebrow.textContent = feature.page.eyebrow;
  featurePageTitle.textContent = feature.page.title;
  featurePageDescription.textContent = feature.page.description;

  if (featureKey === "macro") {
    renderMacroWorkspace();
    return;
  }

  renderMovementWorkspace(featureKey);
}

function openDashboardHome(featureKey = activeFeature) {
  stopCamera();
  renderHomeFeature(featureKey);
  featurePage.classList.add("hidden");
  dashboardHome.classList.remove("hidden");
}

function updateThemeButton() {
  const isLightMode = document.body.classList.contains("theme-light");
  modeButton.textContent = isLightMode ? "Mode: Dusk" : "Mode: Light";
}

function applyTheme(theme) {
  const isLightMode = theme === "light";
  document.body.classList.toggle("theme-light", isLightMode);
  document.body.classList.toggle("theme-dusk", !isLightMode);
  localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  updateThemeButton();
}

function populateProfile(user) {
  if (!user) {
    return;
  }

  profileNameHeading.textContent = `${user.name}'s Profile`;
  profileNameValue.textContent = user.name;
  profileUsernameValue.textContent = user.username;
  profileAgeValue.textContent = `${user.age} years`;
  profileWeightValue.textContent = `${user.weight} kg`;
  profileHeightValue.textContent = `${user.height} cm`;
}

function openDashboard(user) {
  currentUserProfile = user;
  stopCamera();
  authView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
  populateProfile(user);
  syncMacroWeight();
  openDashboardHome("strength");
  closeMenu();
  closeProfile();
}

function openAuth() {
  stopCamera();
  dashboardView.classList.add("hidden");
  authView.classList.remove("hidden");
  currentUserProfile = null;
  resetMacroForm();
  openDashboardHome("strength");
  closeMenu();
  closeProfile();
  switchAuthTab("sign-in-form");
}

function toggleMenu() {
  const isOpen = !menuDropdown.classList.contains("hidden");
  menuDropdown.classList.toggle("hidden", isOpen);
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
}

function closeMenu() {
  menuDropdown.classList.add("hidden");
  menuToggle.setAttribute("aria-expanded", "false");
}

function openProfile() {
  profileModal.classList.remove("hidden");
  profileModal.setAttribute("aria-hidden", "false");
}

function closeProfile() {
  profileModal.classList.add("hidden");
  profileModal.setAttribute("aria-hidden", "true");
}

function createUserFromForm(formData) {
  return {
    name: formData.get("name").trim(),
    username: formData.get("username").trim(),
    password: formData.get("password"),
    age: Number(formData.get("age")),
    weight: Number(formData.get("weight")),
    height: Number(formData.get("height")),
  };
}

function validateProfile(user) {
  if (
    !user.name ||
    !user.username ||
    !user.password ||
    !user.age ||
    !user.weight ||
    !user.height
  ) {
    return "Please fill in every field.";
  }

  if ([user.age, user.weight, user.height].some((value) => value <= 0)) {
    return "Age, weight, and height should all be greater than zero.";
  }

  return null;
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchAuthTab(button.dataset.target);
  });
});

signUpForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(signUpForm);
  const newUser = createUserFromForm(formData);
  const validationMessage = validateProfile(newUser);

  if (validationMessage) {
    showToast(validationMessage);
    return;
  }

  const accounts = getAccounts();
  const existingUser = accounts.find(
    (account) =>
      account.username.toLowerCase() === newUser.username.toLowerCase()
  );

  if (existingUser) {
    showToast("That username already exists. Please choose another one.");
    return;
  }

  accounts.push(newUser);
  setAccounts(accounts);
  setCurrentUser(newUser);
  signUpForm.reset();
  resetMacroForm();
  openDashboard(newUser);
  showToast("Account created. You are now signed in.");
});

signInForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(signInForm);
  const username = String(formData.get("username")).trim();
  const normalizedUsername = username.toLowerCase();
  const password = String(formData.get("password"));
  const account = getAccounts().find(
    (user) =>
      user.username.toLowerCase() === normalizedUsername &&
      user.password === password
  );

  if (!account) {
    showToast("Username or password is incorrect.");
    return;
  }

  setCurrentUser(account);
  signInForm.reset();
  openDashboard(account);
  showToast(`Welcome back, ${account.name}.`);
});

featureButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openFeaturePage(button.dataset.feature);
  });
});

featureSwitcher.addEventListener("click", (event) => {
  const button = event.target.closest(".page-switch-button");

  if (!button) {
    return;
  }

  openFeaturePage(button.dataset.pageFeature);
});

selectorList.addEventListener("click", (event) => {
  const button = event.target.closest(".selector-button");

  if (!button) {
    return;
  }

  renderMovementOption(activeFeature, button.dataset.optionId);
});

backHomeButton.addEventListener("click", () => {
  openDashboardHome(activeFeature);
});

cameraToggleButton.addEventListener("click", () => {
  toggleCamera();
});

cameraRecordButton.addEventListener("click", () => {
  toggleRecording();
});

cameraFullscreenButton.addEventListener("click", () => {
  toggleCameraFullscreen();
});

macroForm.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateMacroEstimate(true);
});

macroForm.addEventListener("input", () => {
  calculateMacroEstimate();
});

menuToggle.addEventListener("click", toggleMenu);

profileButton.addEventListener("click", () => {
  closeMenu();
  openProfile();
});

modeButton.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("theme-light")
    ? "dusk"
    : "light";
  applyTheme(nextTheme);
  closeMenu();
  showToast(nextTheme === "light" ? "Light mode enabled." : "Dusk mode enabled.");
});

logoutButton.addEventListener("click", () => {
  setCurrentUser(null);
  signInForm.reset();
  openAuth();
  showToast("You have been logged out.");
});

closeProfileButton.addEventListener("click", closeProfile);

profileModal.addEventListener("click", (event) => {
  if (event.target === profileModal) {
    closeProfile();
  }
});

document.addEventListener("click", (event) => {
  const clickIsInsideMenu =
    menuDropdown.contains(event.target) || menuToggle.contains(event.target);

  if (!clickIsInsideMenu) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    closeProfile();
  }
});

document.addEventListener("fullscreenchange", () => {
  cameraFullscreenButton.textContent =
    document.fullscreenElement === cameraStage ? "Exit Full Screen" : "Full Screen";
});

function initializeApp() {
  buildFeatureSwitcher();
  renderMacroFoodFields();
  resetMacroResults();
  updateCameraLabels();
  renderHomeFeature("strength");

  const savedTheme = readStorage(STORAGE_KEYS.theme, "dusk");
  applyTheme(savedTheme);

  const currentUser = getCurrentUser();

  if (currentUser) {
    openDashboard(currentUser);
    return;
  }

  openAuth();
}

initializeApp();
