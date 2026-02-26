// ===============================
//  Turning the Tide of Trauma Dashboard Script
// ===============================

// --- Initialize Supabase (only once) ---
const SUPABASE_URL = "https://yfspyudakffkrmholudj.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlmc3B5dWRha2Zma3JtaG9sdWRqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NDI3ODIsImV4cCI6MjA3NTQxODc4Mn0.inTuhNes5OwlJFIKMgr8VN_2RkedvbdtMujWjA_WFNE";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Cached Elements ---
const contentArea = document.getElementById("contentArea");
const sectionTitle = document.getElementById("sectionTitle");

// ===============================
//  Disclaimer Modal Logic
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("disclaimerModal");
  const acceptBtn = document.getElementById("acceptDisclaimer");
  const dashboardMain = document.querySelector("main");
  const sidebar = document.querySelector("aside");

  // Lock dashboard initially
  dashboardMain.style.pointerEvents = "none";
  sidebar.style.pointerEvents = "none";
  dashboardMain.style.opacity = "0.3";
  sidebar.style.opacity = "0.3";

  // Check if already accepted
  const accepted = localStorage.getItem("tttDisclaimerAccepted");
  if (accepted) {
    modal.style.display = "none";
    dashboardMain.style.pointerEvents = "auto";
    sidebar.style.pointerEvents = "auto";
    dashboardMain.style.opacity = "1";
    sidebar.style.opacity = "1";
  }

  // When "I Understand" is clicked
  acceptBtn.addEventListener("click", () => {
    localStorage.setItem("tttDisclaimerAccepted", "true");
    modal.style.display = "none";

    // Unlock dashboard
    dashboardMain.style.pointerEvents = "auto";
    sidebar.style.pointerEvents = "auto";
    dashboardMain.style.opacity = "1";
    sidebar.style.opacity = "1";
  });
});

// ===============================
//  User Authentication + Profile Setup
// ===============================
document.addEventListener("DOMContentLoaded", async () => {
  // Fetch current user
  const { data: { user }, error } = await sb.auth.getUser();

  if (error) {
    console.error("Error fetching user:", error.message);
    return;
  }

  // Redirect if not logged in
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  // --- Display avatar and name ---
  const navbarAvatar = document.getElementById("navbarAvatar");
  const profilePreview = document.getElementById("profilePreview");
  const userName = document.getElementById("userName");

  const avatarUrl = user.user_metadata?.avatar_url || "img/default-avatar.png";
  if (navbarAvatar) navbarAvatar.src = avatarUrl;
  if (profilePreview) profilePreview.src = avatarUrl;

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.username ||
    user.email;

  if (userName) userName.textContent = displayName;

  // --- Profile dropdown toggle ---
  const profileBtn = document.getElementById("profileBtn");
  const profileMenu = document.getElementById("profileMenu");

  profileBtn?.addEventListener("click", () => {
    profileMenu?.classList.toggle("hidden");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (event) => {
    if (!profileBtn.contains(event.target) && !profileMenu.contains(event.target)) {
      profileMenu.classList.add("hidden");
    }
  });
});

// ===============================
//  Avatar Upload Preview
// ===============================
const profileUpload = document.getElementById("profileUpload");
const profilePreview = document.getElementById("profilePreview");

if (profileUpload) {
  profileUpload.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        profilePreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

// ===============================
//  Session Check
// ===============================
(async () => {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    alert("Please log in first.");
    window.location.href = "index.html";
  }
})();

// ===============================
//  Logout
// ===============================
document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  await sb.auth.signOut();
  window.location.href = "index.html";
});

// ===============================
//  Sidebar Navigation
// ===============================
document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", async () => {
    document.querySelectorAll(".nav-link").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const section = button.dataset.section;
    sectionTitle.textContent = button.textContent.trim();

    switch (section) {
        case "chat":
            await loadChat();
            break;
      case "providers":
        await loadProviders();
        break;
      case "research":
        await loadResearch();
        break;
      case "news":
        await loadNews();
        break;
      case "events":
        await loadEvents();
        break;
      case "skills":
        await loadSkills();
        break;
      case "feedback":
        await loadFeedback();
        break;

    }
  });
});


// ===============================
//  Content Loading Functions
// ===============================

async function loadChat() {
  sectionTitle.textContent = "💬 Community Chat";

  contentArea.innerHTML = `
    <div class="flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden" style="height: calc(100vh - 180px);">
      
      <!-- Chat Header -->
      <div class="px-6 py-4 border-b-2 flex items-center justify-between flex-shrink-0" style="background-color: #98b791;">
        <div>
          <h3 class="text-xl font-bold text-white">General</h3>
          <p class="text-sm text-gray-100">Community discussions</p>
        </div>
        <div class=" text-sm">
          <span id="onlineCount">• Online</span>
        </div>
      </div>

      <!-- Messages Area -->
      <div id="chatBox" class="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        <!-- Messages will appear here -->
      </div>

      <!-- Message Input -->
      <div class="border-t-2 p-4 bg-white flex-shrink-0">
        <form id="chatForm" class="flex items-center space-x-3">
          <input 
            type="text" 
            id="chatInput" 
            placeholder="Type your message here..." 
            class="flex-1 border-2 rounded-full px-5 py-3 focus:outline-none focus:border-green-400 transition"
            style="border-color: #98b791;"
            required
          />
          <button 
            type="submit" 
            class="px-6 py-3 rounded-full text-white font-semibold transition transform hover:scale-105 hover:shadow-lg" 
            style="background-color: #98b791;">
            Send
          </button>
        </form>
      </div>
    </div>
  `;

  const chatBox = document.getElementById("chatBox");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");

  // Load existing messages
  const { data: messages } = await sb
    .from("messages")
    .select("*")
    .order("created_at", { ascending: true });

  if (messages) renderMessages(messages);

  // Real-time listener
  sb.channel("public:messages")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
      appendMessage(payload.new);
    })
    .subscribe();

  // Handle sending message
  if (chatForm) {
    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const message = chatInput.value.trim();
      if (!message) return;

      const { data: { user } } = await sb.auth.getUser();
      const username = user.user_metadata?.full_name || user.email;

      await sb.from("messages").insert([{ user_name: username, content: message }]);
      chatInput.value = "";
    });
  }

  function renderMessages(messages) {
    if (!chatBox) return;
    chatBox.innerHTML = "";
    messages.forEach(appendMessage);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function appendMessage(msg) {
    if (!chatBox) return;
    
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("flex", "items-start", "space-x-3", "animate-fadeIn");
    
    // Create avatar
    const avatar = document.createElement("div");
    avatar.classList.add("w-10", "h-10", "rounded-full", "flex", "items-center", "justify-center", "text-white", "font-bold", "flex-shrink-0");
    avatar.style.backgroundColor = stringToColor(msg.user_name);
    avatar.textContent = msg.user_name.charAt(0).toUpperCase();
    
    // Create message content
    const contentDiv = document.createElement("div");
    contentDiv.classList.add("flex-1", "bg-white", "rounded-xl", "p-4", "shadow-md", "border-l-4");
    contentDiv.style.borderLeftColor = stringToColor(msg.user_name);
    
    contentDiv.innerHTML = `
      <div class="flex items-baseline justify-between mb-1">
        <span class="font-bold text-gray-800">${msg.user_name}</span>
        <span class="text-xs text-gray-500">${formatTime(msg.created_at)}</span>
      </div>
      <p class="text-gray-700 leading-relaxed">${escapeHtml(msg.content)}</p>
    `;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  // Helper function to generate consistent colors from strings
  function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ['#98b791', '#01669c', '#f28c8c', '#c79779'];
    return colors[Math.abs(hash) % colors.length];
  }

  // Helper function to format time
  function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Helper function to escape HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}


async function loadProviders() {
  const { data } = await sb.from("providers").select("*");
  contentArea.innerHTML = data?.length
    ? data
        .map(
          (p) => `
        <div class="p-4 bg-white shadow rounded">
          <h3 class="font-bold text-lg">${p.name}</h3>
          <p>${p.services}</p>
          <p class="text-sm text-gray-600">${p.location}</p>
        </div>`
        )
        .join("")
    : "<p>No providers yet.</p>";
}
async function loadHome() {
  sectionTitle.textContent = "Home Feed";
  contentArea.innerHTML = `
    <div class="text-center mb-10">
      <p class="section-description max-w-3xl mx-auto">
        Welcome to the <strong>Turning the Tide of Trauma</strong> Dashboard — your central hub for resources, learning, and connection.
        Explore trauma-informed research, inspiring stories, and skill-building opportunities all in one place.
      </p>
    </div>

    <div class="dashboard-grid">
      <!-- Bubble 1 -->
      <div class="dashboard-bubble bubble-green">
        <h3>Healing Through Knowledge</h3>
        <p>
          Discover research and articles exploring trauma recovery, resilience, and community-based healing methods.
          Learn from experts and South African case studies to deepen your understanding of trauma-informed care.
        </p>
      </div>

      <!-- Bubble 2 -->
      <div class="dashboard-bubble bubble-pink">
        <h3>Community & Connection</h3>
        <p>
          Engage with a network of professionals, advocates, and survivors who are shaping new paths for healing.
          Together, we build support systems grounded in empathy and empowerment.
        </p>
      </div>

      <!-- Bubble 3 -->
      <div class="dashboard-bubble bubble-tan">
        <h3>Events & Training</h3>
        <p>
          Stay informed about upcoming events, webinars, and workshops designed to equip individuals and
          organisations with practical trauma-informed skills.
        </p>
      </div>

      <!-- Bubble 4 -->
      <div class="dashboard-bubble bubble-green">
        <h3>Feedback & Collaboration</h3>
        <p>
          Share your experiences, ideas, or feedback to help us grow this community and improve our shared resources.
          Every voice contributes to a stronger, more connected movement.
        </p>
      </div>
    </div>
  `;
}


async function loadResearch() {
  contentArea.innerHTML = `
    <div class="space-y-6">
      <h2 class="text-2xl font-bold text-[#01669c]">Academic Articles and Papers on Trauma and Trauma Recovery</h2>
      <p class="text-gray-700 font-semibold">Contents</p>
      <ul class="list-disc pl-5 text-gray-800">
        <li>Article 1 - The impact of childhood trauma on children's wellbeing and adult behaviour</li>
        <li>Article 2 - Trauma as a mediator of childhood adversity and mental illness in South Africa: A path analysis</li>
        <li>Article 3 - Recovery from psychological trauma</li>
        <li>Article 4 - Huge investments, poor outcomes: The impact of violence and trauma on learning</li>
        <li>Article 5 - Developing an Understanding of Complex Trauma Among Child Sexual Assault Survivors in South Africa</li>
        <li>Article 6 - Trauma and Mental Health in South Africa: Overview</li>
      </ul>

      <div class="space-y-10 mt-8">

        <!-- Article 1 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 1: The Impact of Childhood Trauma on Children's Wellbeing and Adult Behaviour</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Authors:</strong> Cheyenne Downey, Aoife Crummy<br>
          University College Dublin, Ireland</p>
          <a href="https://www.sciencedirect.com/science/article/pii/S2468749921000375" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Abstract:</strong> This article explores how childhood trauma affects wellbeing and adult behaviour through interviews with nine clinical professionals in Ireland. It examines coping mechanisms such as denial, isolation, and substance abuse, and their link to depression, anxiety, and self-esteem.</p>
        </div>

        <!-- Article 2 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 2: Trauma as a Mediator of Childhood Adversity and Mental Illness in South Africa</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Authors:</strong> Michael D. Galvin, Ann Scheunemann, Lesley Chiwaye, Zoleka Luvuno, Andrew W. Kim, Aneesa Moolla<br>Published May 2025</p>
          <a href="https://sajp.org.za/index.php/sajp/article/view/2276/3887" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Abstract:</strong> This study uses path analysis to examine how adult trauma mediates the effects of childhood adversity on mental illness among South African psychiatric patients.</p>
        </div>

        <!-- Article 3 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 3: Recovery from Psychological Trauma</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Author:</strong> Judith L. Herman, MD<br>Department of Psychiatry, The Cambridge Hospital, USA</p>
          <a href="https://onlinelibrary.wiley.com/doi/10.1046/j.1440-1819.1998.0520s5S145.x" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Abstract:</strong> Recovery from trauma involves three stages — establishing safety, retelling the story, and reconnecting with others. Treatment depends on the survivor’s stage of recovery and requires strong professional support systems.</p>
        </div>

        <!-- Article 4 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 4: Huge Investments, Poor Outcomes — The Impact of Violence and Trauma on Learning</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Author:</strong> Marcina Singh<br>University of Johannesburg, South Africa</p>
          <a href="https://sajce.co.za/index.php/sajce/article/view/1522/3044" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Abstract:</strong> Despite significant educational investments, South African learners continue to underperform due to the effects of violence and trauma that hinder learning and emotional wellbeing.</p>
        </div>

        <!-- Article 5 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 5: Understanding Complex Trauma Among Child Sexual Assault Survivors in South Africa</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Author:</strong> Lizette M. Berry<br>University of Cape Town & University of Amsterdam</p>
          <a href="https://onlinelibrary.wiley.com/doi/10.1002/car.70012" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Abstract:</strong> This study investigates the mental health adjustment of children who experienced sexual assault and highlights the need for trauma-informed therapeutic models addressing both child and caregiver trauma.</p>
        </div>

        <!-- Article 6 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-bold text-xl mb-2 text-[#01669c]">Article 6: Trauma and Mental Health in South Africa — Overview</h3>
          <p class="text-sm text-gray-600 mb-2"><strong>Authors:</strong> Gail E. Wyatt, April Thames, Leickness Simbayi, Dan J. Stein, Jonathan Burns, Mashudu Maselesele</p>
          <a href="https://doi.org/10.1037/tra0000144" target="_blank" class="text-[#98b791] underline">Read Article</a>
          <p class="mt-4"><strong>Excerpt:</strong> Violence and trauma represent one of South Africa’s leading public health crises. The Phodiso Program promotes culturally integrated trauma research and the training of new leaders in mental health research.</p>
        </div>
      </div>
    </div>
  `;
}


async function loadNews() {
  contentArea.innerHTML = `
    <div class="space-y-8">
      <p class="text-gray-700">Inspirational Books by Inspirational Women</p>

      <h3 class="text-xl font-semibold text-[#98b791] mt-6">Memoirs</h3>
      <p class="text-gray-700">
        These memoirs tell the stories of survivors who have transformed trauma into healing and strength. 
        Each story offers courage, resilience, and the message that recovery is possible.
      </p>

      <!-- Memoirs Section -->
      <div class="grid md:grid-cols-2 gap-6 mt-4">

        <!-- Book 1 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">Quest for Love: Memoir of a Child Sex Slave</h4>
          <p class="text-gray-700">By Anneke Lucas</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            This memoir invites the reader into the heart and mind of a young Belgian girl sold by her mentally ill mother into a murderous pedophile network. 
            Her story suggests that heinous suffering can unlock deep spiritual treasures of transcendence and unconditional love.
          </p>
          <a href="https://www.amazon.com/Quest-Love-Memoir-Child-Slave/dp/1649631908" target="_blank" class="text-[#98b791] underline text-sm">Read Book</a>
        </div>

        <!-- Book 2 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">Miss America by Day: Lessons Learned from Ultimate Betrayals and Unconditional Love</h4>
          <p class="text-gray-700">By Marilyn Van Derbur</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            Marilyn Van Derbur, a former Miss America, reveals her experience of childhood sexual abuse by her father from ages 5 to 18. 
            After decades of silence, she broke the taboo and opened the door for countless survivors to share their truth. 
            Her memoir is both devastating and healing, a testament to reclaiming one’s voice.
          </p>
          <a href="https://www.missamericabyday.com/" target="_blank" class="text-[#98b791] underline text-sm">Official Book Site</a>
        </div>

        <!-- Book 3 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">A Stolen Life: A Memoir</h4>
          <p class="text-gray-700">By Jaycee Dugard</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            Jaycee Lee Dugard was kidnapped at age 11 and held captive for 18 years. 
            During that time she became both a mother and survivor. 
            Her story is one of unimaginable endurance, strength, and reclaiming identity after captivity.
          </p>
          <a href="https://www.youtube.com/watch?v=Aw8H7LhDqkE" target="_blank" class="text-[#98b791] underline text-sm">Watch Documentary</a>
        </div>

        <!-- Book 4 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">When Secrets Become Stories: Women Speak Out</h4>
          <p class="text-gray-700">Edited by Sue Nyathi</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            This powerful anthology brings together the voices of South African women who boldly share their experiences of abuse, shame, and recovery. 
            Through storytelling, these women reclaim agency and offer solidarity to others still trapped in silence.
          </p>
          <a href="https://youtu.be/DIoePtvr3HU?si=G4wdAqlVAe_JzU_-" target="_blank" class="text-[#98b791] underline text-sm">Watch Discussion</a>
        </div>

        <!-- Book 5 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">Boiling a Frog Slowly: A Memoir of Love Gone Wrong</h4>
          <p class="text-gray-700">By Cathy Park Kelly</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            A deeply personal story of a South African woman escaping a toxic, gaslighting relationship. 
            Cathy Park Kelly reflects on healing, reclaiming her creativity, and thriving beyond trauma. 
            Her book offers clarity and hope for anyone in harmful situations.
          </p>
          <a href="https://www.litnet.co.za/interview-with-cathy-park-kelly-author-of-boiling-a-frog-slowly/" target="_blank" class="text-[#98b791] underline text-sm">Read Interview</a>
        </div>

        <!-- Book 6 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">Brutal Legacy: A Memoir</h4>
          <p class="text-gray-700">By Tracy Going</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            Tracy Going, South Africa’s beloved broadcaster, recounts her fall from public grace after surviving a violent relationship. 
            She documents her painful journey through the courts, her mental health battles, and eventual empowerment through truth-telling and resilience.
          </p>
          <a href="https://www.news24.com/life/books/brutal-legacy-by-tracy-going-20180124" target="_blank" class="text-[#98b791] underline text-sm">Read Article</a>
        </div>

        <!-- Book 7 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">We Don’t Talk About It. Ever.</h4>
          <p class="text-gray-700">By Desiree-Anne Martin</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            A fearless memoir set in apartheid-era Cape Town. Desiree-Anne Martin confronts sexual abuse, addiction, and identity in a moving journey toward recovery and self-acceptance.
          </p>
          <a href="https://www.writingworks.co.za/2021/02/12/book-review-we-dont-talk-about-it-ever-by-desiree-anne-martin/" target="_blank" class="text-[#98b791] underline text-sm">Read Book Review</a>
        </div>

        <!-- Book 8 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h4 class="font-bold text-lg text-[#01669c]">Khwezi: The Remarkable Story of Fezekile Ntsukela Kuzwayo</h4>
          <p class="text-gray-700">By Redi Tlhabi</p>
          <p class="mt-2 text-gray-600 text-sm long-text">
            A powerful biography about Fezekile Kuzwayo, who courageously accused a political figure of rape. 
            Her moral victory reshaped South Africa’s understanding of gender-based violence and resistance.
          </p>
          <a href="https://www.goodreads.com/book/show/36001620-khwezi" target="_blank" class="text-[#98b791] underline text-sm">Learn More</a>
        </div>
      </div>

      <!-- Healing Books Section -->
      <div class="mt-10">
        <h3 class="text-xl font-semibold text-[#98b791]">Recommended Books for Healing</h3>
        <div class="grid md:grid-cols-2 gap-6 mt-4">
          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">The Courage to Heal: A Guide for Women Survivors of Child Sexual Abuse</h4>
            <p class="text-gray-700">By Ellen Bass and Laura Davis</p>
            <a href="https://www.lauradavis.net/the-courage-to-heal/" target="_blank" class="text-[#98b791] underline text-sm">Visit Site</a>
          </div>

          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">Healing for Trauma: In the South African Context</h4>
            <p class="text-gray-700">By Yvonne Retief</p>
            <a href="https://www.yvonnretief.co.za/" target="_blank" class="text-[#98b791] underline text-sm">Yvonne Retief - Home</a>
          </div>

          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">From Trauma to Abundance: Change Your Mind - Change Your World</h4>
            <p class="text-gray-700">By Sharon Dill</p>
            <a href="https://www.sharondill.com/" target="_blank" class="text-[#98b791] underline text-sm">Author Site</a>
          </div>

          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">What Happened To You? Conversations on Trauma, Resilience and Healing</h4>
            <p class="text-gray-700">By Dr. Bruce Perry & Oprah Winfrey</p>
            <a href="https://www.oprah.com/app/what-happened-to-you.html" target="_blank" class="text-[#98b791] underline text-sm">Official Page</a>
          </div>

          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">The Body Keeps The Score</h4>
            <p class="text-gray-700">By Bessel van der Kolk</p>
            <a href="https://www.goodreads.com/book/show/18693771-the-body-keeps-the-score" target="_blank" class="text-[#98b791] underline text-sm">Goodreads</a>
          </div>

          <div class="bg-white p-6 rounded-lg shadow">
            <h4 class="font-bold text-lg text-[#01669c]">The Great Book of Journaling</h4>
            <p class="text-gray-700">By Eric Maisel & Lynda Monk</p>
            <a href="https://journalcouncil.com/the-great-book-of-journaling/" target="_blank" class="text-[#98b791] underline text-sm">Read More</a>
          </div>
        </div>
      </div>
    </div>
  `;

  // Apply read-more toggle to long text
  setupReadMore();
}



async function loadEvents() {
  contentArea.innerHTML = "<p>Upcoming events will show up here.</p>";
}

async function loadSkills() {
  contentArea.innerHTML = "<p>Workshops & training programs coming soon.</p>";
}

async function loadFeedback() {
  const { data, error } = await sb
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    contentArea.innerHTML = "<p>Failed to load feedback. Please try again later.</p>";
    return;
  }

  contentArea.innerHTML = `
    <h2 class="text-2xl font-bold text-[#01669c] mb-6">User Feedback</h2>
    <div class="grid md:grid-cols-2 gap-6">
      ${
        data.length
          ? data
              .map(
                (fb) => `
        <div class="bg-white border border-[#98b791]/40 shadow-sm rounded-lg p-6 hover:shadow-md transition">
          <p class="text-gray-800 italic leading-relaxed">"${fb.message}"</p>
          <p class="text-[#98b791] font-semibold mt-3 text-right">— ${
            fb.name || "Anonymous"
          }</p>
        </div>`
              )
              .join("")
          : `<p class="text-gray-600">No feedback has been submitted yet. Be the first to share your thoughts!</p>`
      }
    </div>`;
}
// =====================================
//   Read More / Read Less Toggle
// =====================================
function setupReadMore() {
  document.querySelectorAll(".long-text").forEach((el) => {
    const full = el.textContent.trim();
    if (full.length <= 250) return; // short text stays as is

    const short = full.slice(0, 250) + "...";
    el.innerHTML = `<span class="text-snippet">${short}</span>
      <button class="read-more-btn text-[#98b791] underline ml-1">Read more</button>`;

    el.querySelector(".read-more-btn").addEventListener("click", (e) => {
      const btn = e.target;
      const showingShort = btn.textContent.includes("more");
      btn.textContent = showingShort ? "Read less" : "Read more";
      el.querySelector(".text-snippet").textContent = showingShort ? full : short;
    });
  });
}

