// CollegeMate is a rule-based chatbot. It answers from local JSON files
// and does not use a paid AI API or generative AI model.

const databases = {
  college: null,
  courses: [],
  admissions: [],
  cutoffs: [],
  fees: [],
  scholarships: [],
  placements: [],
  facilities: [],
  hostelTransport: [],
  examinations: [],
  contacts: [],
  faqs: [],
  sources: []
};

let conversationTopic = null;
let typingRow = null;

const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const clearChatButton = document.getElementById("clearChatButton");
const suggestedQuestions = document.getElementById("suggestedQuestions");
const categoryButtons = document.querySelectorAll(".category-button");

async function loadJsonFile(fileName) {
  const relativeUrl = new URL(fileName, document.baseURI);
  const response = await fetch(relativeUrl, { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load " + fileName + " (" + response.status + ")");
  return response.json();
}

async function loadAllData() {
  try {
    const [
      college,
      courses,
      admissions,
      cutoffs,
      fees,
      scholarships,
      placements,
      facilities,
      hostelTransport,
      examinations,
      contacts,
      faqs,
      sources,
      oldFaqs
    ] = await Promise.all([
      loadJsonFile("college_info.json"),
      loadJsonFile("courses.json"),
      loadJsonFile("admissions.json"),
      loadJsonFile("cutoffs.json"),
      loadJsonFile("fees.json"),
      loadJsonFile("scholarships.json"),
      loadJsonFile("placements.json"),
      loadJsonFile("facilities.json"),
      loadJsonFile("hostel_transport.json"),
      loadJsonFile("examinations.json"),
      loadJsonFile("contacts.json"),
      loadJsonFile("faqs.json"),
      loadJsonFile("sources.json"),
      loadJsonFile("faq.json").catch(() => [])
    ]);

    databases.college = college;
    databases.courses = courses;
    databases.admissions = admissions;
    databases.cutoffs = cutoffs;
    databases.fees = fees;
    databases.scholarships = scholarships;
    databases.placements = placements;
    databases.facilities = facilities;
    databases.hostelTransport = hostelTransport;
    databases.examinations = examinations;
    databases.contacts = contacts;
    databases.faqs = [...faqs, ...oldFaqs];
    databases.sources = sources;

    displaySuggestedQuestions();
  } catch (error) {
    console.error("JSON loading error:", error);
    displayChatbotMessage(
      "I could not load all the college information. Please refresh the page and check that all JSON files are deployed."
    );
  }
}

function cleanUserMessage(message) {
  return message
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectGreeting(message) {
  const text = cleanUserMessage(message);
  const greetings = ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"];

  if (greetings.some((word) => text === word || text.startsWith(word + " "))) return true;
  return ["how are you", "how r u", "how do you do"].some((phrase) => text.includes(phrase));
}

function detectIntent(message) {
  const text = cleanUserMessage(message);

  if (/^(bye|goodbye|see you|take care)$/.test(text) || text.includes("good bye")) return "goodbye";
  if (text.includes("thank") || text === "thanks") return "thanks";
  if (text === "ok" || text === "okay") return "acknowledgement";
  if (text.includes("who are you") || text.includes("your name")) return "identity";
  if (text.includes("what can you do") || text.includes("help me")) return "capabilities";

  if (text.includes("hostel")) return "hostel";
  if (text.includes("transport") || text.includes("bus")) return "transport";
  if (text.includes("scholarship") || text.includes("freeship") ||
      text.includes("tfws") || text.includes("financial aid")) return "scholarships";
  if (text.includes("cutoff") || text.includes("cut off") || text.includes("closing percentile") ||
      text.includes("closing rank")) return "cutoffs";
  if (text.includes("fee") || text.includes("tuition") || text.includes("payment")) return "fees";
  if (text.includes("admission") || text.includes("apply") || text.includes("mht cet") ||
      text.includes("jee") || text.includes("cap round") || text.includes("counselling") ||
      text.includes("dse") || text.includes("documents")) return "admissions";
  if (text.includes("placement") || text.includes("package") || text.includes("company") ||
      text.includes("internship") || text.includes("recruit")) return "placements";
  if (text.includes("facility") || text.includes("library") || text.includes("laboratory") ||
      text.includes("lab") || text.includes("sports") || text.includes("canteen") ||
      text.includes("club") || text.includes("campus")) return "facilities";
  if (text.includes("exam") || text.includes("academic calendar") ||
      text.includes("syllabus") || text.includes("result") || text.includes("attendance")) return "examinations";
  if (text.includes("contact") || text.includes("phone") || text.includes("email") ||
      text.includes("address") || text.includes("location") || text.includes("where is")) return "contact";
  if (text.includes("course") || text.includes("branch") || text.includes("department") ||
      text.includes("b tech") || text.includes("m tech") || text.includes("mms") ||
      text.includes("phd") || text.includes("postgraduate") || text.includes("biomedical") ||
      text.includes("information technology") || text.includes("computer engineering") ||
      text.includes("electronics and computer science") || text.includes("extc") ||
      text.includes("it intake") || text.includes("it course")) return "courses";
  if (text.includes("college") || text.includes("institute") || text.includes("about vit") ||
      text.includes("tell me about")) return "college";

  return "unknown";
}

function findCourse(message) {
  const text = cleanUserMessage(message);

  return databases.courses.find((course) => {
    const name = cleanUserMessage(course.name);
    const id = cleanUserMessage(course.id).replace(/-/g, " ");
    const keywords = (course.questionKeywords || []).map(cleanUserMessage);
    return text.includes(name) || text.includes(id) ||
      keywords.some((keyword) => text.includes(keyword)) ||
      (course.specializations || []).some((item) => text.includes(cleanUserMessage(item)));
  }) || null;
}

function findMatchingFAQ(message) {
  const cleaned = cleanUserMessage(message);
  if (!cleaned) return null;

  let bestMatch = null;
  let bestScore = 0;

  databases.faqs.forEach((faq) => {
    let score = 0;
    const question = cleanUserMessage(faq.question || "");
    if (cleaned === question) score += 20;

    const searchText = [
      faq.question || "",
      faq.answer || "",
      ...(faq.questionKeywords || []),
      ...(faq.keywords || [])
    ].join(" ");

    const words = cleanUserMessage(searchText).split(" ");
    words.forEach((word) => {
      if (word.length >= 4 && cleaned.includes(word)) score += 2;
    });

    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  });

  return bestScore >= 4 ? bestMatch : null;
}

function findRecord(records, message) {
  const text = cleanUserMessage(message);
  let best = null;
  let bestScore = 0;

  records.forEach((record) => {
    const words = (record.questionKeywords || record.keywords || []).map(cleanUserMessage);
    let score = words.filter((word) => word && text.includes(word)).length;
    if (record.category && text.includes(cleanUserMessage(record.category))) score += 2;
    if (score > bestScore) {
      best = record;
      bestScore = score;
    }
  });

  return bestScore > 0 ? best : null;
}

function recordSource(record) {
  if (!record || !record.sourceUrl) return "";
  return `\nSource: ${record.sourceName || "VIT official source"} — ${record.sourceUrl}`;
}

function findCollegeInformation(intent, message) {
  const text = cleanUserMessage(message);

  if (intent === "college") {
    const college = databases.college;
    return `${college.name} (${college.shortName}) is located in ${college.location}. VIT was established in ${college.establishmentYear}. ${college.autonomousStatus} ${college.affiliation} ${college.naac} Official website: ${college.website}`;
  }

  if (intent === "courses") {
    const course = findCourse(message);
    if (course) {
      conversationTopic = course.name;
      return `${course.name}\nDepartment: ${course.department}\nDegree: ${course.degreeType}\nDuration: ${course.duration}\nPublished intake: ${course.intake}\nEligibility: ${course.eligibility}\nHonours/minor options: ${course.honoursOrMinor}\nDescription: ${course.description}${recordSource(course)}`;
    }

    return `VIT offers undergraduate B.Tech programmes, M.Tech programmes, Master of Management Studies and Ph.D. programmes. Ask me specifically about Information Technology, Computer Engineering, Electronics and Computer Science, Electronics and Telecommunication, Biomedical Engineering, M.Tech or MMS.`;
  }

  if (intent === "admissions") {
    const record = findRecord(databases.admissions, text);
    if (record) return `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}`;
  }

  if (intent === "cutoffs") {
    const record = findRecord(databases.cutoffs, text);
    return record
      ? `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}`
      : "Official cutoff information is not currently available in the chatbot database. Please check the official admission website.";
  }

  if (intent === "fees") {
    const record = findRecord(databases.fees, text);
    if (conversationTopic && text.includes("fee")) {
      return `${record ? record.answer : "Official fee information is not currently available."}${record ? recordSource(record) : "\nSource: https://vit.edu.in/admissions/"}\nCourse context: ${conversationTopic}\nAcademic year: ${record ? record.academicYear : "2026-27"}`;
    }
    return record
      ? `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}`
      : "Which fee do you mean: B.Tech, direct second-year B.Tech, M.Tech or MMS?";
  }

  if (intent === "scholarships") {
    const record = findRecord(databases.scholarships, text);
    return record ? `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}` : "Scholarship information is not yet verified.";
  }

  if (intent === "placements") {
    const record = findRecord(databases.placements, text);
    return record
      ? `${record.answer}${recordSource(record)}`
      : "Official placement information is not currently available for every programme.";
  }

  if (intent === "facilities") {
    const record = findRecord(databases.facilities, text);
    return record ? `${record.answer}${recordSource(record)}` : "Which facility do you mean: library, laboratories, sports, student clubs or general campus infrastructure?";
  }

  if (intent === "hostel" || intent === "transport") {
    const record = databases.hostelTransport.find((item) =>
      intent === "hostel" ? item.category === "hostel" : item.category === "transport"
    );
    return record ? `${record.answer}${recordSource(record)}` : "Please contact VIT for confirmation.";
  }

  if (intent === "examinations") {
    const record = findRecord(databases.examinations, text);
    return record
      ? `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}`
      : "Please open the official VIT Examination page for notices and timetables.";
  }

  if (intent === "contact") {
    const record = findRecord(databases.contacts, text);
    if (record) return `${record.answer}${recordSource(record)}\nAcademic year: ${record.academicYear}`;
    return `VIT's main admission telephone number is 022 24161126. Please specify UG, DSE, M.Tech or MMS admission for the relevant enquiry number.`;
  }

  return null;
}

function getFallbackResponse() {
  return "I am not sure how to answer that yet. Try asking about VIT, courses, admissions, cutoffs, fees, placements, facilities, hostel, transport or contact information.";
}

function getContextualAnswer(message) {
  const text = cleanUserMessage(message);
  const intent = detectIntent(message);

  if (intent === "thanks") return "You are welcome! You can ask me about VIT courses, admissions, fees or placements.";
  if (intent === "acknowledgement") return "Okay. What else would you like to know?";
  if (intent === "identity") return "I am CollegeMate, the rule-based college assistant for Vidyalankar Institute of Technology. I answer from local JSON data and official VIT links.";
  if (intent === "capabilities") return "I can help with VIT information, courses, admissions, cutoffs, fees, scholarships, placements, campus facilities, student support and contact details.";
  if (intent === "goodbye") return "Goodbye! I hope CollegeMate helped you.";

  if (detectGreeting(message)) {
    if (text.includes("how are you")) return "I am ready to help! Which VIT information would you like?";
    return "Hello! I am CollegeMate for Vidyalankar Institute of Technology. What would you like to know?";
  }

  // Short follow-up questions reuse the course mentioned earlier in the chat.
  if (conversationTopic && (
    text === "what about cutoff" ||
    text === "what is the cutoff" ||
    text === "what about fees" ||
    text === "what is the fee" ||
    text === "fees" ||
    text === "cutoff"
  )) {
    return findCollegeInformation(text.includes("cutoff") ? "cutoffs" : "fees", text);
  }

  const answer = findCollegeInformation(intent, message);
  if (answer) return answer;

  const faq = findMatchingFAQ(message);
  if (faq) {
    if (faq.category) conversationTopic = faq.category;
    return faq.answer + (faq.sourceUrl ? `\nSource: ${faq.sourceName || "VIT official source"} — ${faq.sourceUrl}` : "");
  }

  return getFallbackResponse();
}

function displayMessage(message, sender) {
  const row = document.createElement("div");
  row.className = "message-row " + sender;

  const avatar = document.createElement("div");
  avatar.className = "avatar " + sender;
  avatar.textContent = sender === "user" ? "YOU" : "VIT";

  const bubble = document.createElement("div");
  bubble.className = "message";

  if (sender === "bot") {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const parts = message.split(urlPattern);
    parts.forEach((part) => {
      if (/^https?:\/\//.test(part)) {
        const link = document.createElement("a");
        link.href = part;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = part;
        bubble.appendChild(link);
      } else {
        bubble.appendChild(document.createTextNode(part));
      }
    });
  } else {
    bubble.textContent = message;
  }

  if (sender === "user") {
    row.appendChild(bubble);
    row.appendChild(avatar);
  } else {
    row.appendChild(avatar);
    row.appendChild(bubble);
  }

  chatMessages.appendChild(row);
  scrollToLatestMessage();
}

function displayUserMessage(message) {
  displayMessage(message, "user");
}

function displayChatbotMessage(message) {
  displayMessage(message, "bot");
}

function scrollToLatestMessage() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  typingRow = document.createElement("div");
  typingRow.className = "message-row bot typing-row";
  typingRow.innerHTML =
    '<div class="avatar bot">VIT</div><div class="message"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>';
  chatMessages.appendChild(typingRow);
  scrollToLatestMessage();
}

function hideTypingIndicator() {
  if (typingRow) {
    typingRow.remove();
    typingRow = null;
  }
}

function clearChat() {
  chatMessages.innerHTML = "";
  conversationTopic = null;
  displayChatbotMessage("Hello again! I am CollegeMate for Vidyalankar Institute of Technology. Ask me about VIT courses, admission or facilities.");
  messageInput.value = "";
  messageInput.focus();
}

function displaySuggestedQuestions() {
  const questions = [
    "Tell me about VIT",
    "Which courses are available?",
    "What is the IT intake?",
    "How can I get admission?",
    "What is the B.Tech fee?",
    "What is the IT cutoff?",
    "What is the highest package?",
    "Does VIT have a library?"
  ];

  suggestedQuestions.innerHTML = "";
  questions.forEach((question) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion-button";
    button.textContent = question;
    button.addEventListener("click", () => handleSuggestedQuestion(question));
    suggestedQuestions.appendChild(button);
  });
}

function handleSuggestedQuestion(question) {
  messageInput.value = question;
  sendMessage();
  messageInput.focus();
}

function handleCategory(category) {
  const questions = {
    "About College": "Tell me about VIT",
    "Courses": "Which courses are available",
    "Admissions": "How can I get admission",
    "Cutoffs": "What is the IT cutoff",
    "Fees": "What is the B.Tech fee",
    "Placements": "What is the highest package",
    "Facilities": "Does VIT have a library",
    "Scholarships": "Are scholarships available",
    "Contact": "How can I contact VIT"
  };

  categoryButtons.forEach((button) => button.classList.remove("active"));
  const selectedButton = [...categoryButtons].find((button) => button.dataset.category === category);
  if (selectedButton) selectedButton.classList.add("active");

  messageInput.value = questions[category];
  sendMessage();
}

function sendMessage() {
  const userMessage = messageInput.value.trim();
  if (!userMessage) {
    displayChatbotMessage("Please type a question before sending.");
    messageInput.focus();
    return;
  }

  displayUserMessage(userMessage);
  messageInput.value = "";
  showTypingIndicator();

  window.setTimeout(() => {
    hideTypingIndicator();
    try {
      displayChatbotMessage(getContextualAnswer(userMessage));
    } catch (error) {
      console.error("Unexpected chatbot error:", error);
      displayChatbotMessage("Something unexpected happened. Please try again or choose a category.");
    }
  }, 450);
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage();
});

clearChatButton.addEventListener("click", clearChat);

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => handleCategory(button.dataset.category));
});

window.addEventListener("error", (event) => {
  console.error("Unexpected JavaScript error:", event.error || event.message);
});

displayChatbotMessage("Hello! I am CollegeMate for Vidyalankar Institute of Technology. How can I help you?");
loadAllData();
