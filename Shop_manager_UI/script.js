const API_URL = "http://127.0.0.1:8000/api/products";

const list = document.getElementById("product-list");
const formBox = document.getElementById("form-box");
const form = document.getElementById("product-form");
const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("form-title");

// ================= SHOW / HIDE FORM =================
function showForm(isEdit = false) {
    formBox.classList.remove("hidden");
    formTitle.textContent = isEdit ? "Edit Product" : "Add Product";
}

function hideForm() {
    formBox.classList.add("hidden");
    form.reset();
    document.getElementById("product-id").value = "";
}

// ================= FETCH LIST =================
async function fetchProducts() {
    try {
        const res = await fetch(API_URL);
        const json = await res.json();

        if (!res.ok) {
            console.error("Fetch error:", json);
            return;
        }

        renderProducts(json.data);
    } catch (err) {
        console.error("Fetch failed:", err);
    }
}

// ================= RENDER LIST (appendChild) =================
function renderProducts(products) {
    list.innerHTML = "";

    products.forEach(p => {
        const li = document.createElement("li");

        const text = document.createElement("span");
        text.textContent = `${p.name} - ${p.price}`;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "action-btn edit";
        editBtn.addEventListener("click", () => loadToForm(p));

        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.className = "action-btn delete";
        delBtn.addEventListener("click", () => deleteProduct(p.id));

        li.appendChild(text);
        li.appendChild(editBtn);
        li.appendChild(delBtn);

        list.appendChild(li);
    });
}

// ================= LOAD DATA TO FORM (EDIT) =================
function loadToForm(p) {
    showForm(true);
    document.getElementById("product-id").value = p.id;
    document.getElementById("name").value = p.name;
    document.getElementById("description").value = p.description ?? "";
    document.getElementById("price").value = p.price;
}

// ================= CREATE / UPDATE =================
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("product-id").value;
    const name = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const priceValue = document.getElementById("price").value;

    if (!name || priceValue === "") {
        alert("Name và Price không được để trống");
        return;
    }

    const isEdit = id !== "";
    const url = isEdit ? `${API_URL}/${id}` : API_URL;

    const payload = {
        name: name,
        description: description,
        price: Number(priceValue)
    };

    // 🔥 FIX CORS: method spoofing cho Laravel
    if (isEdit) {
        payload._method = "PUT";
    }

    try {
        const res = await fetch(url, {
            method: "POST", // ⚠️ LUÔN DÙNG POST
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const json = await res.json();
        console.log("Save response:", json);

        if (!res.ok || json.status === false) {
            alert("Save failed (validation / server error)");
            return;
        }

        hideForm();
        fetchProducts();

    } catch (err) {
        console.error("Save error:", err);
        alert("Cannot connect to API");
    }
});

// ================= DELETE =================
async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!res.ok) {
            alert("Delete failed");
            return;
        }

        fetchProducts();
    } catch (err) {
        console.error("Delete error:", err);
    }
}

// ================= EVENTS =================
addBtn.addEventListener("click", () => showForm(false));
cancelBtn.addEventListener("click", hideForm);

// ================= LOAD LIST FIRST =================
fetchProducts();
