const API_URL = "https://remotive.com/api/remote-jobs";

let jobsData = [];
let currentPage = 0;
const PAGE_SIZE = 6;

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

async function fetchJobs() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    jobsData = data.jobs;
    currentPage = 0;
    renderJobs();
  } catch (error) {
    showError("Failed to fetch jobs. Showing demo data.");
    jobsData = getDemoJobs();
    renderJobs();
  }
}

function renderJobs() {
  const container = document.getElementById("results");
  container.innerHTML = "";

  const keyword = document.getElementById("keywordInput").value.toLowerCase();
  const type = document.getElementById("jobTypeFilter").value;
  const category = document.getElementById("categoryFilter").value;

  let filtered = jobsData.filter(job =>
    job.title.toLowerCase().includes(keyword)
  );

  if (type) filtered = filtered.filter(job => job.job_type === type);
  if (category) filtered = filtered.filter(job => job.category === category);

  const pageJobs = filtered.slice(0, (currentPage + 1) * PAGE_SIZE);

  pageJobs.forEach(job => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${job.title}</h3>
      <p><strong>${job.company_name}</strong></p>
      <p>${job.candidate_required_location || "Remote"}</p>
      <p>${job.salary || "Salary not specified"}</p>
      <a href="${job.url}" target="_blank">Apply</a>
      <button onclick="toggleWishlist('${job.id}')">
        ${wishlist.includes(job.id) ? "★ Saved" : "☆ Save"}
      </button>
    `;
    container.appendChild(card);
  });
}

function toggleWishlist(id) {
  if (wishlist.includes(id))
    wishlist = wishlist.filter(j => j !== id);
  else
    wishlist.push(id);

  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  renderJobs();
  renderWishlist();
}

function renderWishlist() {
  const container = document.getElementById("wishlistContainer");
  container.innerHTML = "";

  jobsData
    .filter(job => wishlist.includes(job.id))
    .forEach(job => {
      container.innerHTML += `
        <div class="card">
          <h3>${job.title}</h3>
          <p>${job.company_name}</p>
        </div>
      `;
    });
}

function showError(message) {
  const container = document.getElementById("results");
  container.innerHTML = `<p>${message}</p>`;
}

function getDemoJobs() {
  return [
    {
      id: "1",
      title: "Frontend Developer",
      company_name: "TechCorp",
      candidate_required_location: "Remote",
      salary: "$60k - $80k",
      url: "#",
      job_type: "full_time",
      category: "software-dev"
    },
    {
      id: "2",
      title: "Finance Analyst",
      company_name: "Finance Inc",
      candidate_required_location: "New York",
      salary: "$50k - $70k",
      url: "#",
      job_type: "full_time",
      category: "finance"
    }
  ];
}

document.getElementById("searchBtn").onclick = fetchJobs;
document.getElementById("refreshBtn").onclick = fetchJobs;
document.getElementById("loadMoreBtn").onclick = () => {
  currentPage++;
  renderJobs();
};

document.getElementById("wishlistToggle").onclick = () => {
  document.getElementById("wishlistSection").classList.toggle("hidden");
  renderWishlist();
};

document.getElementById("contrastToggle").onclick = () => {
  document.body.classList.toggle("high-contrast");
};

fetchJobs();
setInterval(fetchJobs, 60000);
