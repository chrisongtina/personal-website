const $ = selector => document.querySelector(selector);
const {name: artist, bio, contact, works} = portfolio;
document.title = artist + " — Portfolio";
$("#name").textContent = $("#about h2").textContent = artist;
$("#about p").textContent = bio;
document.querySelectorAll(".contact").forEach(a => a.href = contact);

const number = n => String(n).padStart(2, "0");
let current = 0;
function show(index) {
  current = (index + works.length) % works.length;
  const work = works[current];
  [...$("#scene").children].forEach((img, i) => {
    img.classList.toggle("active", i === current);
    img.setAttribute("aria-hidden", i !== current);
  });
  $("h1").textContent = work.title;
  $("#meta").textContent = work.category + "    /    " + work.year;
  $("#position").textContent = number(current + 1);
  $(".track div").style.width = (current + 1) * 100 / works.length + "%";
}
works.forEach((work, index) => {
  const image = new Image();
  image.alt = work.alt;
  image.src = work.image;
  $("#scene").append(image);
  const card = document.createElement("button");
  card.append(image.cloneNode(), work.title);
  card.onclick = () => {
    show(index);
    $("#gallery").close();
  };
  $("#grid").append(card);
});
$("#total").textContent = number(works.length);
show(0);
$("#prev").onclick = () => show(current - 1);
$("#next").onclick = () => show(current + 1);
document.querySelectorAll("[data-open]").forEach(button => {
  button.onclick = () => $("#" + button.dataset.open).showModal();
});
document.querySelectorAll(".close").forEach(button => {
  button.onclick = () => button.closest("dialog").close();
});
document.onkeydown = event => {
  if ($("dialog[open]")) return;
  if (event.key === "ArrowRight") show(current + 1);
  if (event.key === "ArrowLeft") show(current - 1);
};
let start;
$("main").ontouchstart = e => start = e.touches[0];
$("main").ontouchend = e => {
  const end = e.changedTouches[0];
  const dx = start.clientX - end.clientX;
  if (Math.abs(dx) > Math.max(55, Math.abs(start.clientY - end.clientY))) {
    show(current + Math.sign(dx));
  }
};
