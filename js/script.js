let cart = JSON.parse(localStorage.getItem('cart')) || [];

const catalogGrid = document.getElementById('catalog-grid');
const cartItemsBox = document.getElementById('cart-items');
const cartEmptyText = document.getElementById('cart-empty');
const cartTotalEl = document.getElementById('cart-total');
const cartCountEl = document.getElementById('cart-count');
const cartSumEl = document.getElementById('cart-sum');
const openOrderBtn = document.getElementById('open-order-form');

const cartToggleBtn = document.getElementById('cart-toggle');
const cartSection = document.getElementById('cart-section');

const orderModal = document.getElementById('order-modal');
const closeOrderModalBtn = document.getElementById('close-order-modal');
const orderForm = document.getElementById('order-form');

const successModal = document.getElementById('success-modal');
const closeSuccessModalBtn = document.getElementById('close-success-modal');

const orderInputs = document.querySelectorAll('#order-form input');

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Создаёт элемент с классом и текстом. Текст задаётся через textContent,
// поэтому он не может превратиться в HTML-разметку
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function renderCatalog() {
  catalogGrid.replaceChildren();

  products.forEach(function (product) {
    const card = makeElement('article', 'product-card');

    const image = makeElement('img', 'product-card__image');
    image.src = product.image;
    image.alt = product.name;

    const name = makeElement('h3', 'product-card__name', product.name);
    const price = makeElement('p', 'product-card__price', product.price + ' ₽/кг');

    const addBtn = makeElement('button', 'btn', 'Добавить в корзину');
    addBtn.dataset.id = product.id;

    card.append(image, name, price, addBtn);
    catalogGrid.appendChild(card);
  });
}

function renderCart() {
  cartItemsBox.replaceChildren();

  if (cart.length === 0) {
    cartItemsBox.appendChild(cartEmptyText);
    openOrderBtn.disabled = true;
  } else {
    openOrderBtn.disabled = false;

    cart.forEach(function (item) {
      const product = products.find(function (p) {
        return p.id === item.id;
      });

      const sum = product.price * item.quantity;

      const row = makeElement('div', 'cart-item');

      const name = makeElement('span', 'cart-item__name', product.name);

      const controls = makeElement('div', 'cart-item__controls');

      const decreaseBtn = makeElement('button', 'qty-btn', '-');
      decreaseBtn.dataset.action = 'decrease';
      decreaseBtn.dataset.id = product.id;

      const qty = makeElement('span', 'cart-item__qty', item.quantity);

      const increaseBtn = makeElement('button', 'qty-btn', '+');
      increaseBtn.dataset.action = 'increase';
      increaseBtn.dataset.id = product.id;

      controls.append(decreaseBtn, qty, increaseBtn);

      const sumEl = makeElement('span', 'cart-item__sum', sum + ' ₽');

      const removeBtn = makeElement('button', 'remove-btn', 'Удалить');
      removeBtn.dataset.id = product.id;

      row.append(name, controls, sumEl, removeBtn);

      cartItemsBox.appendChild(row);
    });
  }

  updateTotals();
}

function updateTotals() {
  let totalSum = 0;
  let totalCount = 0;

  cart.forEach(function (item) {
    const product = products.find(function (p) {
      return p.id === item.id;
    });

    totalSum += product.price * item.quantity;
    totalCount += item.quantity;
  });

  cartTotalEl.textContent = totalSum;
  cartSumEl.textContent = totalSum;
  cartCountEl.textContent = totalCount;
}

function addToCart(id) {
  const existingItem = cart.find(function (item) {
    return item.id === id;
  });

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: id, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(function (item) {
    return item.id !== id;
  });

  saveCart();
  renderCart();
}

function changeQuantity(id, delta) {
  const item = cart.find(function (item) {
    return item.id === id;
  });

  if (!item) {
    return;
  }

  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart();
  renderCart();
}

catalogGrid.addEventListener('click', function (event) {
  if (event.target.tagName === 'BUTTON') {
    const id = Number(event.target.dataset.id);
    addToCart(id);
  }
});

cartItemsBox.addEventListener('click', function (event) {
  const target = event.target;

  if (target.classList.contains('qty-btn')) {
    const id = Number(target.dataset.id);
    const action = target.dataset.action;
    changeQuantity(id, action === 'increase' ? 1 : -1);
  }

  if (target.classList.contains('remove-btn')) {
    const id = Number(target.dataset.id);
    removeFromCart(id);
  }
});

cartToggleBtn.addEventListener('click', function () {
  cartSection.scrollIntoView({ behavior: 'smooth' });
});

openOrderBtn.addEventListener('click', function () {
  orderModal.classList.add('modal--open');
});

closeOrderModalBtn.addEventListener('click', function () {
  orderModal.classList.remove('modal--open');
});

orderForm.addEventListener('submit', function (event) {
  event.preventDefault();

  orderModal.classList.remove('modal--open');
  orderForm.reset();

  cart = [];
  saveCart();
  renderCart();

  successModal.classList.add('modal--open');
});

closeSuccessModalBtn.addEventListener('click', function () {
  successModal.classList.remove('modal--open');
});

orderInputs.forEach(function (input) {
  input.addEventListener('invalid', function () {
    input.setCustomValidity('Пожалуйста, заполните это поле');
  });

  input.addEventListener('input', function () {
    input.setCustomValidity('');
  });
});

renderCatalog();
renderCart();
