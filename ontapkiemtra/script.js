let employees = JSON.parse(localStorage.getItem("employees")) || [];
let editId = null;
let currentPage = 1;
const tableBody = document.getElementById("tableBody");
const btnSubmit = document.getElementById("btnSubmit");
const btnReset = document.getElementById("btnReset");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const pageSizeSelect = document.getElementById("pageSizeSelect");
function renderTable() {
  const keyword = searchInput.value.trim().toLowerCase();
  let filteredList = employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(keyword) ||
      emp.email.toLowerCase().includes(keyword),
  );
  const sortValue = sortSelect.value;
  if (sortValue === "name_asc")
    filteredList.sort((a, b) => a.fullName.localeCompare(b.fullName));
  if (sortValue === "name_desc")
    filteredList.sort((a, b) => b.fullName.localeCompare(a.fullName));
  if (sortValue === "dob_asc")
    filteredList.sort((a, b) => new Date(a.dob) - new Date(b.dob));
  if (sortValue === "dob_desc")
    filteredList.sort((a, b) => new Date(b.dob) - new Date(a.dob));

  const pageSize = parseInt(pageSizeSelect.value);
  const totalItems = filteredList.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageData = filteredList.slice(startIndex, endIndex);
  tableBody.innerHTML = "";
  document.getElementById("totalBadge").innerText =
    `${employees.length} nhân viên`;
  document.getElementById("listCount").innerText = `${totalItems} kết quả`;

  if (totalItems === 0) {
    document.getElementById("emptyState").style.display = "block";
    document.getElementById("emptyText").innerText = keyword
      ? "Không tìm thấy nhân viên phù hợp."
      : "Chưa có nhân viên nào.";
  } else {
    document.getElementById("emptyState").style.display = "none";
    pageData.forEach((emp, index) => {
      const row = `
                <tr>
                    <td>${startIndex + index + 1}</td>
                    <td class="td-name">${emp.fullName}</td>
                    <td>${emp.dob.split("-").reverse().join("/")}</td>
                    <td class="td-email">${emp.email}</td>
                    <td>${emp.address || "---"}</td>
                    <td>
                        <div class="td-actions">
                            <button class="btn btn-sm btn-edit" onclick="editEmployee('${emp.id}')">✏ Sửa</button>
                            <button class="btn btn-sm btn-delete" onclick="deleteEmployee('${emp.id}', '${emp.fullName}')">✕ Xóa</button>
                        </div>
                    </td>
                </tr>`;
      tableBody.innerHTML += row;
    });
  }
  renderPagination(totalPages);
}
function renderPagination(totalPages) {
  const container = document.getElementById("pagination");
  container.innerHTML = "";
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.innerText = i;
    btn.className = i === currentPage ? "active" : "";
    btn.onclick = () => {
      currentPage = i;
      renderTable();
    };
    container.appendChild(btn);
  }
}
btnSubmit.onclick = function () {
  const name = document.getElementById("inputName").value.trim();
  const dob = document.getElementById("inputDob").value;
  const email = document.getElementById("inputEmail").value.trim();
  const address = document.getElementById("inputAddress").value.trim();
  if (!name || !dob || !email)
    return alert("Vui lòng điền đủ các trường có dấu *");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return alert("Email không đúng định dạng!");
  const emailExist = employees.some(
    (e) => e.email === email && e.id !== editId,
  );
  if (emailExist) return alert("Email này đã tồn tại trong hệ thống!");
  if (editId) {
    const index = employees.findIndex((e) => e.id === editId);
    employees[index] = {
      ...employees[index],
      fullName: name,
      dob,
      email,
      address,
    };
    alert("Cập nhật nhân viên thành công!");
  } else {
    const newEmp = {
      id: "NV" + (employees.length + 1), // ID = số lượng + 1
      fullName: name,
      dob,
      email,
      address,
    };
    employees.push(newEmp);
    alert("Thêm nhân viên thành công!");
  }
  localStorage.setItem("employees", JSON.stringify(employees));
  resetForm();
  renderTable();
};
function deleteEmployee(id, name) {
  if (confirm(`Bạn có chắc muốn xóa nhân viên [${name}] không?`)) {
    employees = employees.filter((e) => e.id !== id);
    localStorage.setItem("employees", JSON.stringify(employees));
    alert("Xóa nhân viên thành công!");
    renderTable();
  }
}
function editEmployee(id) {
  const emp = employees.find((e) => e.id === id);
  if (!emp) return;
  editId = id;
  document.getElementById("inputName").value = emp.fullName;
  document.getElementById("inputDob").value = emp.dob;
  document.getElementById("inputEmail").value = emp.email;
  document.getElementById("inputAddress").value = emp.address;

  document.getElementById("formTitle").innerText = "Cập nhật nhân viên";
  btnSubmit.innerText = "Lưu thay đổi";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function resetForm() {
  editId = null;
  document.getElementById("inputName").value = "";
  document.getElementById("inputDob").value = "";
  document.getElementById("inputEmail").value = "";
  document.getElementById("inputAddress").value = "";
  document.getElementById("formTitle").innerText = "Thêm nhân viên mới";
  btnSubmit.innerText = "Thêm nhân viên";
}
searchInput.oninput = () => {
  currentPage = 1;
  renderTable();
};
sortSelect.onchange = renderTable;
pageSizeSelect.onchange = () => {
  currentPage = 1;
  renderTable();
};
btnReset.onclick = resetForm;
renderTable();
