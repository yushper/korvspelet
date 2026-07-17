async function loadFeed() {
  const res = await fetch("/api/feed");
  const feed = await res.json();

  document.getElementById("feed").innerHTML = feed.map(p => `
    <div class="post">
      <p><strong>${p.username}</strong> åt en korv!</p>
      <img src="/uploads/${p.image_path}" />
      <small>${p.created_at}</small>
    </div>
  `).join("");
}

async function loadToplist() {
  const res = await fetch("/api/toplist");
  const list = await res.json();

  document.getElementById("toplist").innerHTML = list.map(u => `
    <p>${u.username}: ${u.count} korvar</p>
  `).join("");
}

document.getElementById("uploadForm").addEventListener("submit", async e => {
  e.preventDefault();
  const formData = new FormData(e.target);

  await fetch("/api/upload", { method: "POST", body: formData });
  loadFeed();
  loadToplist();
});

loadFeed();
loadToplist();
