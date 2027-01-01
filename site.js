const $ = selector => document.querySelector(selector);
const { name: owner, email, linkedIn, resume, bio, projects } = portfolio;

document.querySelectorAll("[data-name]").forEach(el => el.textContent = owner);
$("#email").href = "mailto:" + email;
$("#email span").textContent = email;
$("#linkedin").href = linkedIn;
$("#linkedin span").textContent = linkedIn.replace(/^https?:\/\/(www\.)?/, "");
$("#resume").href = resume || "mailto:" + email + "?subject=CV%20request";
if (resume) {
  $("#resume span").textContent = "View résumé (PDF)";
  $("#resume").target = "_blank";
  $("#resume").rel = "noopener";
}
$("#profile p").textContent = bio;
$("#credit").textContent = portfolio.credit || "";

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
  tile.querySelector(".location").textContent = project.location;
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
  $("#location").textContent = project.location;
  $("#year").textContent = project.year;
  $("#type").textContent = project.type;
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
  } else if (about || contact) {
    const img = about ? $("#profile img") : $("#contact-info img");
    const photo = (about ? portfolio.profileImage : projects[1]) || projects[0];
    img.hidden = !photo;
    if (photo) setImage(img, photo);
  }
  const title = collection ? "Architecture Portfolio" : projects[index]?.title || navLink.textContent;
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
