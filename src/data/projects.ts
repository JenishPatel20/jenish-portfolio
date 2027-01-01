export type RoleFilter = "ai-ml" | "full-stack" | "systems" | "mobile";

export interface Project {
  id: string;
  title: string;
  /** One line for lists and the mountain. */
  short: string;
  description: string;
  tags: string[];
  roles: RoleFilter[];
  /** Shown larger, at the top of the projects page. */
  featured?: boolean;
  github?: string;
  demo?: string;
  year: number;
  highlight?: string;
  // Case study extended fields
  overview?: string;
  approach?: string;
  results?: string;
  architecture?: { label: string; detail: string }[];
  /** What Jenish built in a project made with others. */
  part?: string;
  /** The code can't be shared. */
  privateCode?: boolean;
}

export const projects: Project[] = [
  {
    id: "evacuation-simulator",
    title: "Adaptive Crowd and Evacuation Simulator",
    short: "How a crowd gets out of a stadium when exits are crowded, blocked or on fire.",
    description:
      "A browser simulator that shows how people leave a building or a stadium, and how smarter routing helps when exits are crowded, blocked or cut off by fire.",
    tags: ["TypeScript", "Three.js", "Vite", "Web Workers", "Playwright"],
    roles: ["full-stack", "systems"],
    featured: true,
    github: "https://github.com/HerikPatel/Adaptive-Crowd-and-evacuation-simulator-",
    demo: "https://adaptive-crowd-and-evacuation-simul.vercel.app/",
    year: 2026,
    part:
      "In a team of four, I built the 3D stadium: its geometry, the linked 2D and 3D views, the crowd figures and the free camera. I also built how each person picks a route through the stadium based on their own walking speed.",
    highlight: "A 3D stadium with 1,000 people at about 60 frames per second on an M1 MacBook Pro",
    overview:
      "The shortest way out is not always the fastest one once everybody takes it. This simulator lets you fill a building or a model of Rutgers' SHI Stadium with people, block an exit or start a fire, and compare how different routing strategies clear the crowd. It is a research prototype from a Rutgers course, not a safety planning tool.",
    approach:
      "Each person has their own walking speed and avoids the people around them. Routes come from search algorithms such as A*, and the adaptive strategy sends people around a crowd when the detour is clearly worth it. The 2D plan and the 3D view show the same running simulation, and comparisons run in Web Workers so the page stays responsive. The same seed always gives the same run.",
    results:
      "With 500 people in the stadium, adaptive routing cleared the crowd 6 to 9% faster on average across three seeds. Those runs are simulations on an earlier version of the movement model. With 100 people there was almost no difference, because nobody was queueing.",
    architecture: [
      { label: "Maps", detail: "Campus buildings and the stadium, with exits you can block" },
      { label: "Routing", detail: "Shortest path, congestion aware and shared flow field" },
      { label: "Movement", detail: "Personal speeds, queues and collision avoidance" },
      { label: "Views", detail: "Linked 2D plan and Three.js stadium, with live measurements" },
    ],
  },

  // ─── FULL STACK ──────────────────────────────────────────────────────────────

  {
    id: "auction-master",
    title: "Auction Master",
    short: "An auction marketplace with manual and automatic bidding.",
    description:
      "A full-stack auction marketplace with manual and automatic bidding, reserve prices, image uploads, email alerts and an admin dashboard.",
    tags: ["Node.js", "Express", "MySQL", "Firebase", "JavaScript", "Multer", "Nodemailer", "REST API"],
    roles: ["full-stack"],
    year: 2025,
    part:
      "I built the current bids, order history and my auctions pages, and the Node.js and MySQL endpoints behind them. That includes working out how an auction ended: won, or reserve not met.",
    privateCode: true,
    highlight: "Buyers, customer representatives and admins each get their own side of one marketplace",
    overview:
      "Auction Master covers the whole life of an auction. People sign up, list an item with photos, bid by hand or set an automatic limit, and get an email when something they want comes up. Customer representatives and admins have their own views.",
    approach:
      "The backend is Node.js and Express on MySQL. Firebase handles sign-in and storage, Multer takes the image uploads, and Nodemailer sends alerts that match new listings to the categories and price ranges a buyer saved. The JavaScript frontend refreshes live auctions every three seconds.",
    results:
      "The finished marketplace runs from listing to final result: bidding and automatic bidding, reserve prices, order history, notifications, admin reports and CSV export.",
    architecture: [
      { label: "Client", detail: "HTML/CSS/JavaScript auction and account flows" },
      { label: "Auth & Media", detail: "Firebase Authentication/Storage + Multer uploads" },
      { label: "API", detail: "Node.js + Express bidding, auction and notification logic" },
      { label: "Data & Messaging", detail: "MySQL persistence + Nodemailer + CSV export" },
    ],
  },

  // ─── AI / ML ─────────────────────────────────────────────────────────────────

  {
    id: "edge-ai-benchmark",
    title: "Edge AI LLM Benchmark",
    short: "Language models running and measured inside the browser, with no server.",
    description:
      "Runs small open-source language models entirely in the browser with WebGPU, with no server and no API bill. It measures speed, heat slowdown and answer quality, then compares them with Gemini and Claude.",
    tags: ["WebGPU", "WebLLM", "JavaScript", "Python", "Gemini API", "Anthropic API", "MMLU"],
    roles: ["ai-ml"],
    github: "https://github.com/Antarathapliyal31/edge-ai-project",
    year: 2026,
    part:
      "I built the model picker, the run-all benchmark for the small models and the CSV export for each model, and ran the M1 MacBook tests.",
    featured: true,
    highlight: "Llama 3.2 1B in a browser tab: first token in 73 to 172 ms, then 48 to 52 tokens per second",
    overview:
      "How good is a language model that never leaves your browser? This tool downloads a small model once, keeps it in IndexedDB, and runs it on your own GPU. Companion Python scripts put the same kind of questions to cloud models, so the two can be compared on speed, quality and cost per query.",
    approach:
      "The frontend is plain JavaScript on top of WebLLM. You pick Llama 3.2 1B, Qwen 2.5 1.5B, SmolLM2 1.7B or Llama 3.1 8B, and each run records time to first token and tokens per second over 20 fixed questions in 8 categories. Comparing the first five answers with the last five shows whether the machine is slowing down from heat. Quality is scored on 114 MMLU questions, two from each of 57 subjects.",
    results:
      "In the saved runs, Llama 3.2 1B gave its first token in 73 to 172 ms and wrote 48 to 52 tokens per second. Qwen 2.5 1.5B and SmolLM2 1.7B mostly stayed in the 30s. Results were collected on a Windows PC with an NVIDIA GPU, an M1 Mac and an M2 Pro Mac.",
    architecture: [
      { label: "Browser", detail: "WebGPU-capable client with model selector and benchmark UI" },
      { label: "Local Inference", detail: "@mlc-ai/web-llm executes quantized small LLMs in-browser" },
      { label: "Measurement", detail: "TTFT, TPS, token counts, load/cache and thermal-drop metrics" },
      { label: "Evaluation", detail: "CSV export + MMLU + Gemini/Claude comparison scripts" },
    ],
  },

  {
    id: "industrial-anomaly-detection",
    title: "Industrial Fault Detection via SNNs",
    short: "Spiking neural networks that look for faults in bearing vibration and ECG signals.",
    description:
      "Compares convolutional networks with spiking neural networks, which pass signals as short pulses the way neurons do, at finding faults in machine vibration and heartbeat data.",
    tags: ["PyTorch", "TensorFlow", "SNN", "CNN", "Python", "Jupyter", "CWRU", "ECG"],
    roles: ["ai-ml"],
    year: 2025,
    part:
      "In a team of three, I built the third architecture: a PyTorch spiking network trained with surrogate gradients on both datasets. I also wrote part of the report.",
    github: "https://github.com/HerikPatel/Industrial-anomaly-detection",
    highlight: "Three architectures, two datasets, six notebooks",
    overview:
      "Spiking networks copy how neurons work: they stay quiet until something happens, then fire a short pulse. That could make them a good fit for sensors that run all day. This research project asks whether they can match ordinary CNNs on two real datasets: bearing vibration from Case Western Reserve University, with nine kinds of fault plus healthy motors, and heartbeat recordings from the MIT-BIH and PTBDB sets.",
    approach:
      "Each signal is cut into 32×32 windows. The first architecture trains a CNN in TensorFlow, moves its weights into a PyTorch spiking network and fine-tunes it. The second is a deeper CNN, as a stronger baseline. The third stays in PyTorch: it trains a standard network first, then a spiking one. Spikes have no useful gradient, so training uses a smooth stand-in, called a surrogate gradient, and turns each input into a rate of pulses.",
    results:
      "Six notebooks cover every pairing of architecture and dataset, from CNN weights moved into a spiking network to spiking networks trained directly. The code, the data and the report are public.",
    architecture: [
      { label: "Signals", detail: "CWRU bearing vibration + ECG heartbeat data" },
      { label: "Preprocessing", detail: "Windowing/normalization into model-ready tensors" },
      { label: "Models", detail: "CNN baselines, CNN→SNN transfer and surrogate-gradient SNNs" },
      { label: "Evaluation", detail: "Notebook-based comparative experiments and research report" },
    ],
  },

  {
    id: "customer-churn",
    title: "Customer Churn Prediction",
    short: "Predicts which customers will leave, and explains why for each one.",
    description:
      "Predicts which customers are about to leave, and shows the reasons for each prediction. Three models, tested on telecom, software and banking customers.",
    tags: ["Python", "XGBoost", "SHAP", "scikit-learn", "pandas", "RandomizedSearchCV"],
    roles: ["ai-ml"],
    github: "https://github.com/JenishPatel20/customer-churn-project",
    year: 2025,
    part:
      "I set up the project, built the first training, evaluation and SHAP pipeline on the Telco data, and produced the final runs and saved reports for all three datasets.",
    featured: true,
    highlight: "AUC of 0.85 on telecom customers and 0.99 on bank customers",
    overview:
      "A score alone doesn't tell a company what to do about a customer who is about to leave. This project predicts churn on three datasets (about 7,000 telecom customers, 10,000 bank customers and 963 software accounts) and uses SHAP to show which facts pushed each prediction up or down. Academic project under Prof. Ruixiang Tang.",
    approach:
      "Each dataset goes through the same three commands: train, evaluate, explain. Logistic regression, random forest and XGBoost are compared on an 80/20 stratified split, with weights to correct for how few customers leave. XGBoost is tuned with a randomized search and 5-fold cross-validation. The last step draws a chart of the top features, and a plot of how each one affects individual customers.",
    results:
      "In the final paper, XGBoost reached a cross-validated AUC of 0.85 on Telco, 0.99 on BankChurners and 0.72 on SaaS, where the data is small and has few warning signs before a customer leaves. SHAP points to contract type and tenure for telecom customers, and to transactions and credit use for bank customers.",
    architecture: [
      { label: "Datasets", detail: "Telco, SaaS and BankChurners raw datasets" },
      { label: "Training", detail: "Preprocessing pipelines + LR/RF/XGBoost; stratified splits" },
      { label: "Tuning", detail: "5-fold RandomizedSearchCV for XGBoost with dataset-specific grids" },
      { label: "Explainability", detail: "ROC/confusion matrices + SHAP bar and beeswarm outputs" },
    ],
  },

  {
    id: "ai-localization",
    title: "Belief-State Robot Localization",
    short: "A lost robot works out where it is in a maze.",
    description:
      "A robot wakes up in a maze with no idea where it is, and has to move until only one answer is left. Compares a simple rule with policies guided by neural networks.",
    tags: ["Python", "PyTorch", "BFS", "CNN", "NumPy", "matplotlib"],
    roles: ["ai-ml"],
    year: 2025,
    part:
      "I built the robot's belief tracking, the breadth-first search solver, all three movement policies and the code that compares them. We shared the work on training the CNNs.",
    privateCode: true,
    highlight: "On larger sets of possible positions, the learned policies beat the greedy one",
    overview:
      "The robot knows the map but not its own position. It keeps a set of every cell it could be in, and each move rules some of them out. The goal is to get that set down to one cell in as few moves as possible.",
    approach:
      "First, a breadth-first search over sets of positions finds the fewest moves needed. That is exact but slow, so a greedy policy heads for dead ends and corners, where the possibilities collapse fastest. Then CNNs written in PyTorch learn to estimate the remaining cost from a six-layer picture of the maze: the walls, the possible positions and the four moves. Two more policies use those estimates to choose each step.",
    results:
      "The three policies were compared on 1 to 20 possible starting positions. The learned policies outperformed the greedy baseline on the larger sets.",
    architecture: [
      { label: "Belief State", detail: "Set of possible robot cells updated after each move" },
      { label: "Encoding", detail: "6-channel grid tensor: blocked, belief mask and 4 movement channels" },
      { label: "Learning", detail: "PyTorch CNN regressors estimate remaining localization cost" },
      { label: "Policies", detail: "π₀ greedy, π₁ C0-guided and π₂ C1/C0-guided comparison" },
    ],
  },

  // ─── MOBILE ───────────────────────────────────────────────────────────────────

  {
    id: "android-photo-manager",
    title: "Android Photo Album Manager",
    short: "A Java photo album app with tags, search and slideshows.",
    description:
      "Native Android photo management app built in Java with 11 Activities covering the complete feature set: create/rename/delete albums, add and tag photos from device storage, search across all albums by Location and Person tags with autocomplete, slideshow view, and on-device serialized persistence.",
    tags: ["Java", "Android SDK", "RecyclerView", "Material Design", "Intents", "Serialization"],
    roles: ["mobile"],
    year: 2023,
    highlight: "11 Activities · AND/OR tag search with autocomplete · zero third-party dependencies",
    overview:
      "A full-featured native Android photo album manager that handles the complete lifecycle of organizing a personal photo library on-device. Users create albums, add photos from device storage, assign Location and Person tags to each photo, search across all albums using tag filters, and view photos in a slideshow. All data is persisted locally via Java serialization — no cloud, no backend.",
    approach:
      "Built entirely in Java targeting Android SDK 29 with no third-party libraries beyond the standard AndroidX stack (RecyclerView, Material Design, ConstraintLayout). The app uses explicit Intents with Serializable extras to pass album and photo data between 11 Activities: MainActivity, AlbumViewerActivity, PhotoDisplayActivity, SlideShowActivity, SearchActivity, SearchResultActivity, SearchResultAlbumsActivity, TagManagerActivity, EditTagActivity, EditAlbumActivity, and AddAlbumActivity. The SearchActivity populates AutoCompleteTextView fields by scanning all existing tags across all albums, then filters photos using AND/OR logic on Location and Person tag pairs. File I/O via FileController handles serialization and deserialization of the full album model to internal app storage.",
    results:
      "Delivered a fully functional multi-screen Android app with clean Activity navigation, working tag-based search with live autocomplete, and persistent on-device storage. The app correctly handles edge cases: album renaming with duplicate detection, photo deletion with list re-selection, and tag editing without data loss.",
  },

  // ─── SYSTEMS / ALGORITHMS ────────────────────────────────────────────────────

  {
    id: "chess-engine",
    title: "Java Chess Engine",
    short: "Two-player chess in Java with the complete rule set.",
    description:
      "Fully playable two-player console chess engine in Java implementing the complete rule set: all 6 piece types with legal move validation, check and checkmate detection, en passant, castling with first-move tracking, pawn promotion to any piece, draw offer, and resign.",
    tags: ["Java", "OOP", "Game Logic", "Algorithms", "2D Arrays"],
    roles: ["systems"],
    year: 2023,
    highlight: "Full rule set: en passant · castling · checkmate detection · pawn promotion",
    overview:
      "A complete command-line chess game where two players enter moves in algebraic notation (e.g. 'e2 e4'). The engine validates every move against the full FIDE rule set, renders the board after each turn with rank/file labels, detects check after every move, and terminates on checkmate or resignation. Pawn promotion supports all four target pieces (Queen, Rook, Bishop, Knight). En passant is tracked with a per-turn state flag, and castling respects the firstMove constraint on both King and Rook.",
    approach:
      "The design is a clean OOP hierarchy: an abstract pieces base class defines the contract (isValid, drawPiece, isWhite, firstMove), with six concrete subclasses — Pawn, Knight, Bishop, Rook, Queen, King — each implementing their own movement validation. The 8×8 board is a static pieces[][] array on chessBoard. Check detection scans the full board for any opponent piece whose isValid + isClearPath would reach the King. Checkmate is confirmed when the King has no legal escape that resolves check. En passant is implemented with a coordinate-level state machine that sets capture coordinates on double-pawn advances and validates the capture on the following move. Algebraic input is parsed with StringTokenizer and mapped to array coordinates via file-to-index and rank-to-index conversions.",
    results:
      "Fully playable two-player chess with all standard rules implemented. Check is announced each turn, checkmate terminates the game with a winner declaration, and all special moves (en passant, castling, promotion) function correctly. The OOP piece hierarchy keeps movement logic encapsulated per-piece and extensible.",
  },
];
