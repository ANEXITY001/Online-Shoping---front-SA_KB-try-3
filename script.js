let products = [];

let selectedCategory = "Все товары";
let sortDirection = "";
let searchQuery = "";
let minPrice = null;
let maxPrice = null;
let selectedProduct = null;
let cart = [];
let profile = null;
let isLoggedIn = false;
let orders = [];

const catalog = document.querySelector("#catalog");
const counter = document.querySelector("#counter");
const filterMessage = document.querySelector("#filterMessage");

const searchInput = document.querySelector("#searchInput");
const minPriceInput = document.querySelector("#minPriceInput");
const maxPriceInput = document.querySelector("#maxPriceInput");
const applyBtn = document.querySelector("#applyBtn");
const resetBtn = document.querySelector("#resetBtn");

const allBtn = document.querySelector("#allBtn");
const electronicsBtn = document.querySelector("#electronicsBtn");
const clothesBtn = document.querySelector("#clothesBtn");
const homeBtn = document.querySelector("#homeBtn");
const ascBtn = document.querySelector("#ascBtn");
const descBtn = document.querySelector("#descBtn");

const categoryButtons = [allBtn, electronicsBtn, clothesBtn, homeBtn];
const sortButtons = [ascBtn, descBtn];

const idInput = document.querySelector("#idInput");
const detailsBtn = document.querySelector("#detailsBtn");
const addBtn = document.querySelector("#addBtn");
const productInfo = document.querySelector("#productInfo");
const detailsMessage = document.querySelector("#detailsMessage");

const cartList = document.querySelector("#cartList");
const cartIdInput = document.querySelector("#cartIdInput");
const plusBtn = document.querySelector("#plusBtn");
const minusBtn = document.querySelector("#minusBtn");
const removeBtn = document.querySelector("#removeBtn");
const clearBtn = document.querySelector("#clearBtn");
const cartMessage = document.querySelector("#cartMessage");
const orderSuccess = document.querySelector("#orderSuccess");
const positionsCount = document.querySelector("#positionsCount");
const unitsCount = document.querySelector("#unitsCount");
const totalSum = document.querySelector("#totalSum");
const checkoutBtn = document.querySelector("#checkoutBtn");

const catalogNavBtn = document.querySelector("#catalogNavBtn");
const cartNavBtn = document.querySelector("#cartNavBtn");
const accountNavBtn = document.querySelector("#accountNavBtn");
const historyNavBtn = document.querySelector("#historyNavBtn");
const navButtons = [catalogNavBtn, cartNavBtn, accountNavBtn, historyNavBtn];

const catalogSection = document.querySelector("#catalogSection");
const cartSection = document.querySelector("#cartSection");
const checkoutSection = document.querySelector("#checkoutSection");
const accountSection = document.querySelector("#accountSection");
const historySection = document.querySelector("#historySection");

const authBlock = document.querySelector("#authBlock");
const profileBlock = document.querySelector("#profileBlock");
const profileInfo = document.querySelector("#profileInfo");
const logoutBtn = document.querySelector("#logoutBtn");
const registerForm = document.querySelector("#registerForm");
const regNameInput = document.querySelector("#regNameInput");
const regEmailInput = document.querySelector("#regEmailInput");
const loginForm = document.querySelector("#loginForm");
const loginEmailInput = document.querySelector("#loginEmailInput");
const accountMessage = document.querySelector("#accountMessage");
const resetDataBtn = document.querySelector("#resetDataBtn");
const resetMessage = document.querySelector("#resetMessage");

const checkoutSummary = document.querySelector("#checkoutSummary");
const checkoutForm = document.querySelector("#checkoutForm");
const recipientInput = document.querySelector("#recipientInput");
const addressInput = document.querySelector("#addressInput");
const paymentInputs = document.querySelectorAll('input[name="payment"]');
const checkoutMessage = document.querySelector("#checkoutMessage");
const backToCartBtn = document.querySelector("#backToCartBtn");

const historyList = document.querySelector("#historyList");

function setActiveButton(buttons, activeButton) {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("active");
  }
  activeButton.classList.add("active");
}

function showSection(section, navButton) {
  catalogSection.classList.add("hidden");
  cartSection.classList.add("hidden");
  checkoutSection.classList.add("hidden");
  accountSection.classList.add("hidden");
  historySection.classList.add("hidden");
  section.classList.remove("hidden");
  setActiveButton(navButtons, navButton);
}

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₽";
}

function findProductById(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

function findCartItem(productId) {
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      return cart[i];
    }
  }
  return null;
}

function removeCartItem(productId) {
  let newCart = [];
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId !== productId) {
      newCart.push(cart[i]);
    }
  }
  cart = newCart;
}

function calculateTotal() {
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    let product = findProductById(cart[i].productId);
    if (product !== null) {
      total += product.price * cart[i].quantity;
    }
  }
  return total;
}

function nextOrderId() {
  let maxId = 0;
  for (let i = 0; i < orders.length; i++) {
    if (orders[i].id > maxId) {
      maxId = orders[i].id;
    }
  }
  return maxId + 1;
}

function saveProfile() {
  localStorage.setItem("os_profile", JSON.stringify(profile));
}

function saveCart() {
  localStorage.setItem("os_cart", JSON.stringify(cart));
}

function saveOrders() {
  try {
    localStorage.setItem("os_orders", JSON.stringify(orders));
    return true;
  } catch (error) {
    return false;
  }
}

function loadData() {
  try {
    let profileText = localStorage.getItem("os_profile");
    if (profileText !== null) {
      profile = JSON.parse(profileText);
    }
    let cartText = localStorage.getItem("os_cart");
    if (cartText !== null) {
      cart = JSON.parse(cartText);
    }
    let ordersText = localStorage.getItem("os_orders");
    if (ordersText !== null) {
      orders = JSON.parse(ordersText);
    }
  } catch (error) {
    accountMessage.textContent = "Сохранённые данные повреждены";
  }
}

function showProducts(list) {
  counter.textContent = "Всего товаров: " + list.length;

  if (list.length === 0) {
    catalog.textContent = "Товары не найдены";
    return;
  }

  let text = "";
  for (let i = 0; i < list.length; i++) {
    text += "ID " + list[i].id + " | " + list[i].name + " | " + list[i].category + " | " + formatPrice(list[i].price) + "\n";
  }
  catalog.textContent = text;
}

function updateCatalog() {
  let visibleProducts = [];

  for (let i = 0; i < products.length; i++) {
    let product = products[i];
    let matchesCategory = selectedCategory === "Все товары" || product.category === selectedCategory;
    let matchesSearch = product.name.toLowerCase().includes(searchQuery);
    let matchesMin = minPrice === null || product.price >= minPrice;
    let matchesMax = maxPrice === null || product.price <= maxPrice;

    if (matchesCategory && matchesSearch && matchesMin && matchesMax) {
      visibleProducts.push(product);
    }
  }

  if (sortDirection === "asc") {
    visibleProducts.sort(function (a, b) {
      return a.price - b.price;
    });
  }

  if (sortDirection === "desc") {
    visibleProducts.sort(function (a, b) {
      return b.price - a.price;
    });
  }

  showProducts(visibleProducts);
}

function updateCart() {
  orderSuccess.textContent = "";
  let text = "";
  let units = 0;
  let total = 0;

  for (let i = 0; i < cart.length; i++) {
    let product = findProductById(cart[i].productId);
    if (product === null) {
      continue;
    }
    let lineTotal = product.price * cart[i].quantity;
    text += "ID " + product.id + " | " + product.name + " | " + formatPrice(product.price) + " × " + cart[i].quantity + " = " + formatPrice(lineTotal) + "\n";
    units += cart[i].quantity;
    total += lineTotal;
  }

  if (cart.length === 0) {
    cartList.textContent = "Корзина пуста";
  } else {
    cartList.textContent = text;
  }

  positionsCount.textContent = "Позиций: " + cart.length;
  unitsCount.textContent = "Единиц: " + units;
  totalSum.textContent = "ИТОГО: " + formatPrice(total);
}

function renderAccount() {
  if (isLoggedIn && profile !== null) {
    authBlock.classList.add("hidden");
    profileBlock.classList.remove("hidden");
    let count = 0;
    for (let i = 0; i < orders.length; i++) {
      if (orders[i].userEmail === profile.email) {
        count += 1;
      }
    }
    let text = "Имя: " + profile.name + "\nEmail: " + profile.email + "\nЗаказов: " + count;
    if (count === 0) {
      text += "\nУ вас пока нет заказов";
    }
    profileInfo.textContent = text;
  } else {
    authBlock.classList.remove("hidden");
    profileBlock.classList.add("hidden");
    resetMessage.textContent = "";
  }
}

function renderHistory() {
  let text = "";
  for (let i = orders.length - 1; i >= 0; i--) {
    let order = orders[i];
    if (order.userEmail === profile.email) {
      text += "Заказ №" + order.id + " | " + new Date(order.createdAt).toLocaleString("ru-RU") + " | " + order.paymentMethod + " | " + order.status + "\n";
      for (let j = 0; j < order.items.length; j++) {
        let item = order.items[j];
        text += item.name + " × " + item.quantity + " = " + formatPrice(item.price * item.quantity) + "\n";
      }
      text += "Итого: " + formatPrice(order.total) + "\n\n";
    }
  }
  if (text === "") {
    historyList.textContent = "У вас пока нет заказов";
  } else {
    historyList.textContent = text;
  }
}

function renderCheckoutSummary() {
  let text = "";
  for (let i = 0; i < cart.length; i++) {
    let product = findProductById(cart[i].productId);
    text += product.name + " × " + cart[i].quantity + " = " + formatPrice(product.price * cart[i].quantity) + "\n";
  }
  text += "Итого: " + formatPrice(calculateTotal());
  checkoutSummary.textContent = text;
}

async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }
    const data = await response.json();
    products = data.products;
    updateCatalog();
    updateCart();
  } catch (error) {
    catalog.textContent = "Не удалось загрузить товары. Откройте страницу через локальный сервер";
    cartList.textContent = "Корзина недоступна: каталог не загружен";
  }
}

catalogNavBtn.addEventListener("click", function () {
  showSection(catalogSection, catalogNavBtn);
});

cartNavBtn.addEventListener("click", function () {
  showSection(cartSection, cartNavBtn);
});

accountNavBtn.addEventListener("click", function () {
  renderAccount();
  showSection(accountSection, accountNavBtn);
});

historyNavBtn.addEventListener("click", function () {
  if (!isLoggedIn || profile === null) {
    accountMessage.textContent = "Сначала войдите в личный кабинет";
    renderAccount();
    showSection(accountSection, accountNavBtn);
    return;
  }
  renderHistory();
  showSection(historySection, historyNavBtn);
});

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  let name = regNameInput.value.trim();
  let email = regEmailInput.value.trim().toLowerCase();

  if (name.length < 2) {
    accountMessage.textContent = "Имя: минимум 2 символа";
    return;
  }
  if (email === "" || !regEmailInput.checkValidity()) {
    accountMessage.textContent = "Введите корректный email";
    return;
  }
  if (profile !== null) {
    accountMessage.textContent = "Профиль уже создан: " + profile.email + ". Войдите по этому email";
    return;
  }

  profile = { name: name, email: email };
  saveProfile();
  isLoggedIn = true;
  regNameInput.value = "";
  regEmailInput.value = "";
  accountMessage.textContent = "";
  renderAccount();
  showSection(accountSection, accountNavBtn);
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  let email = loginEmailInput.value.trim().toLowerCase();

  if (profile === null || email !== profile.email) {
    accountMessage.textContent = "Профиль не найден";
    return;
  }

  isLoggedIn = true;
  loginEmailInput.value = "";
  accountMessage.textContent = "";
  renderAccount();
  showSection(accountSection, accountNavBtn);
});

logoutBtn.addEventListener("click", function () {
  isLoggedIn = false;
  accountMessage.textContent = "";
  renderAccount();
  showSection(accountSection, accountNavBtn);
});

resetDataBtn.addEventListener("click", function () {
  localStorage.removeItem("os_profile");
  localStorage.removeItem("os_cart");
  localStorage.removeItem("os_orders");
  profile = null;
  isLoggedIn = false;
  cart = [];
  orders = [];
  regNameInput.value = "";
  regEmailInput.value = "";
  loginEmailInput.value = "";
  accountMessage.textContent = "";
  renderAccount();
  updateCart();
  resetMessage.textContent = "Учебные данные сброшены. Можно зарегистрироваться заново";
});

checkoutBtn.addEventListener("click", function () {
  if (cart.length === 0) {
    cartMessage.textContent = "Добавьте товары в корзину";
    return;
  }
  if (!isLoggedIn || profile === null) {
    cartMessage.textContent = "Сначала войдите в личный кабинет";
    return;
  }
  cartMessage.textContent = "";
  recipientInput.value = profile.name;
  for (let i = 0; i < paymentInputs.length; i++) {
    paymentInputs[i].checked = false;
  }
  checkoutMessage.textContent = "";
  renderCheckoutSummary();
  showSection(checkoutSection, cartNavBtn);
});

backToCartBtn.addEventListener("click", function () {
  showSection(cartSection, cartNavBtn);
});

checkoutForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!isLoggedIn || profile === null) {
    checkoutMessage.textContent = "Сначала войдите в личный кабинет";
    return;
  }
  if (cart.length === 0) {
    checkoutMessage.textContent = "Добавьте товары в корзину";
    return;
  }

  let recipient = recipientInput.value.trim();
  let address = addressInput.value.trim();
  let payment = document.querySelector('input[name="payment"]:checked');

  if (recipient.length < 2) {
    checkoutMessage.textContent = "Имя получателя: минимум 2 символа";
    return;
  }
  if (address.length < 5) {
    checkoutMessage.textContent = "Адрес доставки: минимум 5 символов";
    return;
  }
  if (payment === null) {
    checkoutMessage.textContent = "Выберите способ оплаты";
    return;
  }

  for (let i = 0; i < cart.length; i++) {
    let product = findProductById(cart[i].productId);
    if (product === null || !Number.isInteger(cart[i].quantity) || cart[i].quantity < 1) {
      checkoutMessage.textContent = "В корзине есть неверная позиция";
      return;
    }
  }

  let items = [];
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    let product = findProductById(cart[i].productId);
    let quantity = cart[i].quantity;
    items.push({ productId: product.id, name: product.name, price: product.price, quantity: quantity });
    total += product.price * quantity;
  }

  let order = {
    id: nextOrderId(),
    createdAt: new Date().toISOString(),
    userEmail: profile.email,
    items: items,
    total: total,
    paymentMethod: payment.value,
    status: "DEMO_CREATED"
  };

  orders.push(order);
  if (!saveOrders()) {
    orders.pop();
    checkoutMessage.textContent = "Не удалось сохранить историю заказов";
    return;
  }

  cart = [];
  saveCart();
  updateCart();
  renderAccount();
  checkoutMessage.textContent = "";
  showSection(cartSection, cartNavBtn);
  orderSuccess.textContent = "Заказ №" + order.id + ". Учебный заказ создан. Оплата не выполнялась";
});

applyBtn.addEventListener("click", function () {
  let search = searchInput.value.trim().toLowerCase();
  let minText = minPriceInput.value.trim();
  let maxText = maxPriceInput.value.trim();
  let min = null;
  let max = null;

  if (minText !== "") {
    min = Number(minText);
    if (!Number.isFinite(min) || min < 0) {
      filterMessage.textContent = "Неверная минимальная цена";
      return;
    }
  }

  if (maxText !== "") {
    max = Number(maxText);
    if (!Number.isFinite(max) || max < 0) {
      filterMessage.textContent = "Неверная максимальная цена";
      return;
    }
  }

  if (min !== null && max !== null && min > max) {
    filterMessage.textContent = "Минимальная цена больше максимальной";
    return;
  }

  searchQuery = search;
  minPrice = min;
  maxPrice = max;
  filterMessage.textContent = "";
  updateCatalog();
});

resetBtn.addEventListener("click", function () {
  searchInput.value = "";
  minPriceInput.value = "";
  maxPriceInput.value = "";
  searchQuery = "";
  minPrice = null;
  maxPrice = null;
  selectedCategory = "Все товары";
  sortDirection = "";
  setActiveButton(categoryButtons, allBtn);
  for (let i = 0; i < sortButtons.length; i++) {
    sortButtons[i].classList.remove("active");
  }
  filterMessage.textContent = "";
  updateCatalog();
});

allBtn.addEventListener("click", function () {
  selectedCategory = "Все товары";
  setActiveButton(categoryButtons, allBtn);
  updateCatalog();
});

electronicsBtn.addEventListener("click", function () {
  selectedCategory = "Электроника";
  setActiveButton(categoryButtons, electronicsBtn);
  updateCatalog();
});

clothesBtn.addEventListener("click", function () {
  selectedCategory = "Одежда";
  setActiveButton(categoryButtons, clothesBtn);
  updateCatalog();
});

homeBtn.addEventListener("click", function () {
  selectedCategory = "Дом";
  setActiveButton(categoryButtons, homeBtn);
  updateCatalog();
});

ascBtn.addEventListener("click", function () {
  sortDirection = "asc";
  setActiveButton(sortButtons, ascBtn);
  updateCatalog();
});

descBtn.addEventListener("click", function () {
  sortDirection = "desc";
  setActiveButton(sortButtons, descBtn);
  updateCatalog();
});

detailsBtn.addEventListener("click", function () {
  let id = Number(idInput.value.trim());
  let product = findProductById(id);

  if (product === null) {
    selectedProduct = null;
    productInfo.textContent = "Товар не выбран";
    detailsMessage.textContent = "Товар с таким ID не найден";
    return;
  }

  selectedProduct = product;
  productInfo.textContent = "ID " + product.id + " | " + product.name + " | " + product.category + " | " + formatPrice(product.price);
  detailsMessage.textContent = "";
});

addBtn.addEventListener("click", function () {
  if (selectedProduct === null) {
    detailsMessage.textContent = "Сначала выберите товар через «Подробнее»";
    return;
  }

  let item = findCartItem(selectedProduct.id);
  if (item === null) {
    cart.push({ productId: selectedProduct.id, quantity: 1 });
  } else {
    item.quantity += 1;
  }

  detailsMessage.textContent = "";
  saveCart();
  updateCart();
});

plusBtn.addEventListener("click", function () {
  let id = Number(cartIdInput.value.trim());
  let item = findCartItem(id);

  if (item === null) {
    cartMessage.textContent = "Товара с таким ID нет в корзине";
    return;
  }

  item.quantity += 1;
  cartMessage.textContent = "";
  saveCart();
  updateCart();
});

minusBtn.addEventListener("click", function () {
  let id = Number(cartIdInput.value.trim());
  let item = findCartItem(id);

  if (item === null) {
    cartMessage.textContent = "Товара с таким ID нет в корзине";
    return;
  }

  if (item.quantity === 1) {
    removeCartItem(id);
  } else {
    item.quantity -= 1;
  }

  cartMessage.textContent = "";
  saveCart();
  updateCart();
});

removeBtn.addEventListener("click", function () {
  let id = Number(cartIdInput.value.trim());
  let item = findCartItem(id);

  if (item === null) {
    cartMessage.textContent = "Товара с таким ID нет в корзине";
    return;
  }

  removeCartItem(id);
  cartMessage.textContent = "";
  saveCart();
  updateCart();
});

clearBtn.addEventListener("click", function () {
  cart = [];
  cartMessage.textContent = "";
  saveCart();
  updateCart();
});

loadData();
renderAccount();
catalog.textContent = "Загрузка товаров...";
cartList.textContent = "Загрузка корзины...";
loadProducts();
