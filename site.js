const $ = selector => document.querySelector(selector);
const { name: owner, email, linkedIn, bio, education, experience, projects } = portfolio;

document.querySelectorAll("[data-name]").forEach(el => el.textContent = owner);
$("#email").href = "mailto:" + email;
$("#email span").textContent = email;
$("#linkedin").href = linkedIn;
$("#linkedin span").textContent = linkedIn.replace(/^https?:\/\/(www\.)?/, "");
$("#bio").prepend(...bio.map(paragraph => {
  const p = document.createElement("p");
  // Render paired ** markers as emphasis without interpreting HTML.
  paragraph.split(/\*\*(.+?)\*\*/).forEach((part, i) => {
    p.append(i % 2 ? textElement("strong", part) : part);
  });
  return p;
}));
$("#tagline").textContent = portfolio.tagline;
$(".heading h1").textContent = portfolio.heading;
for (const part of portfolio.outreach.split(/\b(LinkedIn|email)\b/)) {
  if (part === "LinkedIn" || part === "email") {
    const link = textElement("a", part);
    link.href = part === "email" ? "mailto:" + email : linkedIn;
    if (part === "LinkedIn") {
      link.target = "_blank";
      link.rel = "noopener";
    }
    $("#outreach").append(link);
  } else {
    $("#outreach").append(part);
  }
}
$("#credit").textContent = portfolio.credit || "";

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

for (const entry of education) {
  const item = document.createElement("li");
  const heading = document.createElement("div");
  heading.className = "entry-heading";
  heading.append(textElement("h3", entry.school), textElement("span", entry.dates));
  item.append(heading, textElement("p", [entry.college, entry.location].filter(Boolean).join(" · ")),
    textElement("strong", entry.degree));
  if (entry.minors) item.append(textElement("p", entry.minors));
  if (entry.gpa) item.append(textElement("p", "GPA " + entry.gpa));
  $("#education").append(item);
}

for (const job of experience) {
  const item = document.createElement("li");
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const heading = document.createElement("span");
  heading.className = "entry-heading";
  heading.append(textElement("strong", job.role), textElement("span", job.dates));
  summary.append(heading, textElement("span", [job.organization, job.location].filter(Boolean).join(" · ")));
  details.append(summary, textElement("p", job.description));
  item.append(details);
  $("#experience").append(item);
}

function setImage(img, data) {
  img.src = data.image;
  img.alt = data.alt;
}

let returnPosition;
const tiles = projects.map((project, index) => {
  const tile = $("#tile").content.firstElementChild.cloneNode(true);
  tile.href = "#project/" + project.slug;
  tile.addEventListener("click", () => {
    returnPosition = { tile, scrollY: window.scrollY };
  });
  const img = tile.querySelector("img");
  if (index > 1) img.loading = "lazy";
  setImage(img, project);
  tile.querySelector(".title").textContent = project.title;
  tile.querySelector(".subheading").textContent = project.subheading;
  tile.querySelector(".year").textContent = project.year;
  $(".projects").append(tile);
  return tile;
});

const views = document.querySelectorAll("[data-view]");
views.forEach(button => {
  button.addEventListener("click", () => {
    $(".projects").dataset.layout = button.dataset.view;
    views.forEach(view => view.setAttribute("aria-pressed", view === button));
  });
});

function showProject(index) {
  const project = projects[index];
  setImage($("#detail img"), project);
  $("#detail h1").textContent = project.title;
  $("#detail p").textContent = project.description;
  $("#subheading").textContent = project.subheading;
  $("#year").textContent = project.year;
  $("#next").hidden = projects.length < 2;
  $("#next").href = tiles[(index + 1) % tiles.length].href;

  $("#additional").replaceChildren();
  for (const photo of project.additional || []) {
    const img = new Image();
    img.loading = "lazy";
    setImage(img, photo);
    $("#additional").append(img);
  }
}

history.scrollRestoration = "manual";
function render(event) {
  const index = projects.findIndex(p => location.hash === "#project/" + p.slug);
  const about = location.hash === "#about";
  const contact = location.hash === "#contact";
  const collection = !about && !contact && index === -1;

  $("#collection").hidden = !collection;
  $("#profile").hidden = !about;
  $("#contact-info").hidden = !contact;
  $("#detail").hidden = index === -1;
  $('nav [aria-current]')?.removeAttribute("aria-current");
  const active = about || contact ? location.hash : "#work";
  const navLink = $(`nav [href="${active}"]`);
  navLink.setAttribute("aria-current", "page");

  if (index !== -1) {
    showProject(index);
  } else if (about) {
    const img = $("#profile img");
    const photo = portfolio.profileImage || projects[0];
    img.hidden = !photo;
    if (photo) setImage(img, photo);
  }
  const title = collection ? portfolio.tagline : projects[index]?.title || navLink.textContent;
  document.title = owner + " — " + title;

  if (collection && returnPosition) {
    window.scrollTo(0, returnPosition.scrollY);
    returnPosition.tile.focus({ preventScroll: true });
    returnPosition = null;
  } else {
    window.scrollTo(0, 0);
    if (event) $("main").focus({ preventScroll: true });
  }
}

window.addEventListener("hashchange", render);
render();

$("#top").addEventListener("click", () => {
  $(".identity").focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
