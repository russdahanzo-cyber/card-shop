// Loads cards.json and renders the grid. Uses textContent only, so user text is never run as HTML.
(function () {
  const grid = document.getElementById("card-grid");
  const status = document.getElementById("status");
  const shopName = document.getElementById("shop-name");
  const tagline = document.getElementById("shop-tagline");
  const filterButtons = document.querySelectorAll(".filter");

  let allCards = [];
  let currentFilter = "all";

  function formatPrice(amount, currency) {
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(amount);
    } catch (e) {
      return String(amount);
    }
  }

  function isSafeImageUrl(url) {
    // Only local relative paths or data: images. No remote hosts by default.
    return typeof url === "string" && url.length > 0 && (/^[\w\-./]+$/.test(url) || /^data:image\/(png|jpeg|webp);base64,/.test(url));
  }

  function buildCard(card) {
    const li = document.createElement("li");
    li.className = "card";

    const imageBox = document.createElement("div");
    imageBox.className = "card-image";
    if (isSafeImageUrl(card.image)) {
      const img = document.createElement("img");
      img.src = card.image;
      img.alt = card.name || "Card image";
      img.loading = "lazy";
      imageBox.appendChild(img);
    } else {
      imageBox.textContent = "No image yet";
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h2");
    title.textContent = card.name || "Untitled";

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = [card.set, card.number, card.condition].filter(Boolean).join(" · ");

    const desc = document.createElement("p");
    desc.className = "desc";
    desc.textContent = card.description || "";

    body.append(title, meta, desc);

    if (card.forSale) {
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = formatPrice(card.price, card.currency);
      body.appendChild(price);
    } else {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Not for sale";
      body.appendChild(badge);
    }

    li.append(imageBox, body);
    return li;
  }

  function render() {
    const cards = allCards.filter(function (c) {
      if (currentFilter === "sale") return c.forSale === true;
      if (currentFilter === "collection") return c.forSale !== true;
      return true;
    });

    grid.replaceChildren();
    cards.forEach(function (c) { grid.appendChild(buildCard(c)); });
    status.textContent = cards.length === 0 ? "No cards in this view yet." : "";
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach(function (b) { b.classList.toggle("active", b === btn); });
      render();
    });
  });

  fetch("cards.json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data.shop) {
        if (data.shop.name) {
          shopName.textContent = data.shop.name;
          document.title = data.shop.name;
        }
        if (data.shop.tagline) tagline.textContent = data.shop.tagline;
      }
      allCards = Array.isArray(data.cards) ? data.cards : [];
      render();
    })
    .catch(function () {
      status.textContent = "Could not load the card list.";
    });
})();
