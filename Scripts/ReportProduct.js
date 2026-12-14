document.addEventListener("DOMContentLoaded", () => {
  console.log("ReportProduct.js loaded successfully");
  reportProductPageLoaded();
});
// ==========================================================INITIALIZATION=============================================================
const getById = (id) => document.getElementById(id);
const getByClass = (cls) => document.getElementsByClassName(cls);
const selectorEl = (el) => document.querySelector(el);
const selectorElAll = (el) => document.querySelectorAll(el);

const elForm = {
  lblFined: getById("lblFined"),
  divFinedType: getById("divFinedType"),
  btnGeneratePDF: getById("btnGeneratePDF"),
};
// =================================================EVENTS==================================================
selectorElAll("#cardFind .form-control, #cardFind .form-select").forEach(
  (el) => {
    el.addEventListener("change", async (e) => {
      e.target.classList.remove("is-invalid");

      if (e.target.id === "findby") {
        const findby = e.target.value;
        elForm.lblFined.innerText = findby || "Fined";
        await bindFined(findby);
        toggleShow(elForm.divFinedType, false);
      }

      if (e.target.id === "fined") {
        const findby = getById("findby").value;
        const fined = e.target.value;
        toggleShow(elForm.divFinedType, false);
        getById("finedtype").innerHTML = "";
        if (!["all"].includes(fined) && ["product"].includes(findby)) {
          toggleShow(elForm.divFinedType, true);
          await bindFinedType(fined);
        }
      }
    });
    el.addEventListener("input", (e) => {
      e.target.classList.remove("is-invalid");
    });
  },
);

selectorEl("#btnFind").addEventListener("click", (e) => {
  e.preventDefault();

  selectorElAll(".form-control, .form-select").forEach((el) => {
    el.classList.remove("is-invalid");
  });

  handlerFindReport(e.target.id);
});

selectorEl("#btnReset").addEventListener("click", async (e) => {
  e.preventDefault();

  selectorElAll(".form-control, .form-select").forEach((el) => {
    el.classList.remove("is-invalid");
  });
  toggleShow(elForm.btnGeneratePDF, false);
  toggleShow(elForm.divFinedType, false);
  getById("cardResult").innerHTML = "";
  await Promise.all([
    bindFindBy(),
    bindFined(),
    bindFinedType(),
    bindStatus(),
    bindDate(),
  ]);
});

selectorEl("#btnGeneratePDF").addEventListener("click", (e) => {
  e.preventDefault();

  selectorElAll(".form-control, .form-select").forEach((el) => {
    el.classList.remove("is-invalid");
  });

  handlerGenerateReport(e.target.id);
});
// =================================================FUNCTION================================================
// --------------------------------------------||Binding Function||-----------------------------------------
const bindFindBy = () => {
  let list = ["product", "customer"];
  generateOption("findby", list);
};

const bindStatus = () => {
  let list = ["New Order", "In Production", "On Hold", "Completed"];
  generateOption("status", list, 10);
};

const bindDate = () => {
  const fromdate = getById("fromdate");
  const todate = getById("todate");

  fromdate.value = new Date().toISOString().split("T")[0];
  todate.value = new Date().toISOString().split("T")[0];
};

const bindFined = async (findby) => {
  getById("fined").innerHTML = "";
  if (!findby) return;

  await bindListData({
    elementId: "fined",
    field: "fined",
    params: { findby, rolename: ROLENAME },
    withDefaultOption: true,
    lengthDefaultOption: 1,
  });

  const fined = getById("fined").value;
  if (fined !== "all") {
    await bindFinedType(getById("fined").value);
  }
};
const bindFinedType = async (fined) => {
  getById("finedtype").innerHTML = "";
  if (!fined) return;

  await bindListData({
    elementId: "finedtype",
    field: "finedtype",
    params: { fined, rolename: ROLENAME },
    withDefaultOption: true,
    lengthDefaultOption: 2,
  });
};

const bindSelect = ({
  data,
  elementId,
  withDefaultOption = true,
  lengthDefaultOption = 0,
  onSingle = null,
  afterRender = null,
}) => {
  const select = getById(elementId);
  select.innerHTML = "";

  try {
    // default option
    if (withDefaultOption && data.length > lengthDefaultOption) {
      const opt = document.createElement("option");
      if (elementId === "fined") {
        opt.value = "all";
        opt.text = `ALL ${getById("findby").value.toUpperCase()}`;
      }
      if (elementId === "finedtype") {
        const fined = getById("fined");
        const fname = fined.selectedOptions[0].dataset.name;
        opt.value = "all";
        opt.text = `ALL ${fname.toUpperCase()}`;
      }
      select.add(opt);
    }

    // render options
    data.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.value;
      option.text = item.text.toUpperCase();
      option.setAttribute("data-name", item.text);
      select.add(option);
    });

    select.classList.add("fw-bold");

    // callback setelah render
    if (afterRender) {
      afterRender(data, select);
    }

    // kalau cuma 1 data
    if (data.length === 1 && onSingle) {
      select.selectedIndex = 0;
      onSingle(data[0], select);
    }
  } catch (err) {
    const msg = `bindSelect: ${err.message}`;
    catchMessages(msg);
  }
};

const bindListData = async ({
  elementId,
  field,
  params = {},
  withDefaultOption = true,
  lengthDefaultOption = 0,
  onSingle = null,
  afterRender = null,
}) => {
  try {
    const response = await fetch(`${URIMETHOD}/BindListData`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        data: {
          field,
          ...params,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${response.status}\n${text}`);
    }

    const result = await response.json();
    const data = result.d.list;

    if (!Array.isArray(data)) {
      throw new Error(`No data returned from server : ${field}`);
    }

    bindSelect({
      data,
      elementId,
      withDefaultOption,
      lengthDefaultOption,
      onSingle,
      afterRender,
    });
  } catch (err) {
    const msg = `bindListData: ${err.message}`;
    catchMessages(msg);
  }
};

// --------------------------------------------||Handler Function||---------------------------------------

// Variabel global untuk menyimpan instance datatable agar bisa di-reset/refresh
const handlerFindReport = async (button) => {
  try {
    getById(button).innerHTML = "Processing...";
    swalLoadingShow("Please wait we are processing your request.");

    const fields = [
      "findby",
      "fined",
      "finedtype",
      "status",
      "fromdate",
      "todate",
    ];
    const formData = { rolename: ROLENAME };

    fields.forEach((field) => {
      formData[field] = getById(field).value;
    });

    console.table(formData);

    const response = await fetch(`${URIMETHOD}/MyReport`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ data: formData }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const res = await response.json();
    const result = res.d;

    if (result.error) {
      const err = result.error;

      await isWarning(err.message?.toUpperCase());
      if (err.field) {
        const inputEl = getById(err.field);
        if (inputEl) {
          inputEl.classList.add("is-invalid");
        }
      }
    }

    if (result.success) {
      const dataBagiTabel = result.reportData || [];
      console.log(dataBagiTabel);

      const findby = formData.findby;
      // masukan ke
      if (findby == "customer") {
        renderCustomerTable(dataBagiTabel);
      }
      if (findby == "product") {
        renderProductTable(dataBagiTabel);
      }

      toggleShow(elForm.btnGeneratePDF, false);
      if (["Administrator"].includes(ROLENAME)) {
        toggleShow(elForm.btnGeneratePDF, true);
      }

      Swal.close();
    }
  } catch (error) {
    catchMessages(`handlerFindReport : ${error.message}`);
  } finally {
    getById(button).innerHTML = "Show";
  }
};

const handlerGenerateReport = async (button) => {
  try {
    getById(button).innerHTML = "Processing...";
    swalLoadingShow("Please wait we are processing your request.");

    const fields = [
      "findby",
      "fined",
      "finedtype",
      "status",
      "fromdate",
      "todate",
    ];
    const formData = { rolename: ROLENAME };

    fields.forEach((field) => {
      formData[field] = getById(field).value;
    });

    console.table(formData);

    const response = await fetch(`${URIMETHOD}/GenerateReport`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ data: formData }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const res = await response.json();
    const result = res.d;

    if (result.error) {
      const err = result.error;

      await isWarning(err.message?.toUpperCase());
      if (err.field) {
        const inputEl = getById(err.field);
        if (inputEl) {
          inputEl.classList.add("is-invalid");
        }
      }
    }

    if (result.success) {
      await isSuccess(result.message);
      window.location.href = result.url;
    }
  } catch (error) {
    catchMessages(`handlerFindReport : ${error.message}`);
  } finally {
    getById(button).innerHTML = "Generate PDF Report";
  }
};

// --------------------------------------------||Other Function||-----------------------------------------
const renderCustomerTable = (data) => {
  const container = getById("cardResult");
  container.innerHTML = "";

  if (!data.length) {
    container.innerHTML = "<p class='text-center'>Oops! No data found</p>";
    return;
  }

  // Ambil semua kolom dari object pertama
  const columns = Object.keys(data[0]);

  let html = `<div class="table-responsive">
                <table class="table table-bordered table-striped table-hover" width="100%">
                  <thead>
                    <tr>`;

  // HEADER
  columns.forEach((col) => {
    let width = "5%";
    let findCol = col;
    switch (col) {
      case "No":
        width = "5%";
        break;
      case "CustomerName":
        width = "85%";
        findCol = "Customer Name";
        break;
    }
    html += `<th width="${width}">${findCol}</th>`;
  });

  html += `</tr></thead><tbody>`;

  // BODY
  data.forEach((row) => {
    html += `<tr>`;
    columns.forEach((col) => {
      html += `<td>${row[col] ?? 0}</td>`;
    });
    html += `</tr>`;
  });

  html += `</tbody></table></div>`;

  container.innerHTML = html;
};

const renderProductTable = (data) => {
  console.log(data);
  const container = getById("cardResult");
  container.innerHTML = "";

  if (!data.length) {
    container.innerHTML = "<p class='text-center'>Oops! No data found</p>";
    return;
  }

  let html = "";

  // Group berdasarkan bulan + tahun
  const grouped = data.reduce((acc, row) => {
    const key = `${row.MonthName} ${row.YearNum}`;

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(row);

    return acc;
  }, {});

  Object.keys(grouped).forEach((monthYear) => {
    html += `
      <h4 class="mt-4">
        ${monthYear}
      </h4>

      <div class="table-responsive">
        <table class="table table-bordered table-striped table-hover" width="100%">

          <thead>
            <tr>
              <th width="5%">No</th>
              <th width="85%">Product</th>
              <th width="10%">Qty</th>
            </tr>
          </thead>

          <tbody>
    `;

    grouped[monthYear].forEach((row, index) => {
      html += `
        <tr>
          <td>${index + 1}</td>
          <td>${row.ProductName}</td>
          <td>${row.Qty ?? 0}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;
  });

  container.innerHTML = html;
};
const reportProductPageLoaded = async () => {
  await Promise.all([bindFindBy(), bindStatus(), bindDate()]);
  toggleShow(elForm.btnGeneratePDF, false);
  toggleShow(elForm.divFinedType, false);

  await loaderFadeOut();
};

const generateOption = (elementId, list = [], lengthDefaultOption = 0) => {
  const sel = getById(elementId);
  if (!sel) return;
  sel.innerHTML = ""; // reset

  // Short A-Z
  if (!["trim", "status"].includes(elementId)) {
    list.sort();
  }

  // default option kalau lebih dari 1 data
  if (list.length > lengthDefaultOption) {
    const defaultOption = new Option("", "");
    sel.add(defaultOption);
  }

  list.forEach((item) => {
    const option = new Option(item.toUpperCase(), item);
    option.setAttribute("data-name", item);
    sel.add(option);
  });
};

const toggleShow = (el, show) => {
  if (!el) return;
  el.classList.toggle("d-none", !show);
};

const toggleShowList = (keys, show) => {
  keys.forEach((key) => {
    if (liEl[key]) {
      Array.from(liEl[key]).forEach((li) =>
        li.classList.toggle("d-none", !show),
      );
    }
  });
};

const handlerHideBSModal = (id) => {
  var modalEl = getById(id);
  var modalInstance = bootstrap.Modal.getInstance(modalEl);

  if (modalInstance) {
    modalInstance.hide();
  } else {
    // Jika modal belum pernah di-show dan belum punya instance, buat dan langsung hide
    modalInstance = new bootstrap.Modal(modalEl);
    modalInstance.hide();
  }
};

// HANDLER SHOW BOOTSTRAP MODAL
const handlerShowBSModal = (params) => {
  var myModal = new bootstrap.Modal(getById(params), {
    keyboard: false,
  });
  myModal.show();
};

const catchMessages = (msg) => {
  if (!["Administrator"].includes(ROLENAME))
    msg = "Please contact our IT team at support@onlineorder.au";
  isError(msg);
  console.error(msg);
};
