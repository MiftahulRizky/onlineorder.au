document.addEventListener("DOMContentLoaded", () => {
  if (ROLENAME === "Administrator" || ROLENAME === "PPIC & DE") {
    console.log("Dooe.js loaded successfully");
    console.log("ROLENAME: " + ROLENAME);
    console.log("LEVELNAME: " + LEVELNAME);
    console.log("ITEMACTION: " + ITEMACTION);
    console.log("ITEMID: " + ITEMID);
    console.log("HEADERID: " + HEADERID);
    console.log("ORDERTYPE: " + ORDERTYPE);
    console.log("URIMETHOD: " + URIMETHOD);
  }
  doorPageLoaded();
});
// ==========================================================INITIALIZATION=============================================================
const getById = (id) => document.getElementById(id);
const getByClass = (cls) => document.getElementsByClassName(cls);
const selectorEl = (el) => document.querySelector(el);
const selectorElAll = (el) => document.querySelectorAll(el);

// ===============================================================EVENTS========================================================================
document.querySelectorAll(".form-control, .form-select").forEach((el) => {
  el.addEventListener("change", async (e) => {
    e.target.classList.remove("is-invalid");

    if (e.target.id === "blindtype") {
      const blindtype = e.target.value;
      await handlerElementVisibility(blindtype);
      await bindTubes(DESIGNID, blindtype);
    }

    if (e.target.id === "tubetype") {
      const blinds = document.getElementById("blindtype");
      const blindtype = blinds.value;
      const tubetype = e.target.value;
      await handlerElementVisibility(blindtype, tubetype);
      await bindControls(DESIGNID, blindtype, tubetype);
    }

    if (e.target.id === "controltype") {
      const blinds = document.getElementById("blindtype");
      const blindtype = blinds.value;
      const blindname = blinds.selectedOptions[0].dataset.name;
      const tubetype = document.getElementById("tubetype").value;
      const controltype = e.target.value;
      const controlname = e.target.selectedOptions[0].dataset.name;
      const width = document.getElementById("width").value;
      const frametype = document.getElementById("frametype").value;
      await handlerElementVisibility(blindtype, tubetype, controltype);
      await Promise.all([
        bindSliding(),
        bindStacking(),
        bindTrackless(),
        bindFrameType(blindname, tubetype, controlname, width),
        bindMesh(blindname, controlname, frametype),
        bindHandleSide(blindname, controlname, frametype),
        bindLock(blindname, controlname, frametype),
        bindMidrail(blindname, tubetype, controlname, frametype),
        bindBugseal(blindname, controlname, frametype),
        bindCloser(blindname, controlname, frametype),
        bindHalf(blindname, controlname, frametype),
        bindInstall(blindname, controlname, frametype),
        bindFixing(blindname, controlname, frametype),
        bindFitted(blindname, controlname, frametype),
        bindRemoval(blindname, controlname, frametype),
        bindPetDoorType(blindname, controlname, frametype),
        bindHalf(blindname, controlname, frametype),
        bindInterlock(blindname, controlname, frametype),
        bindExtras(blindname, tubetype, controlname),
      ]);
      if (["Security Door"].includes(blindname)) {
        await Promise.all([bindFrameColour(blindname, tubetype, controlname)]);
      }
      await Promise.all([handlerSetDefaultValues()]);
    }

    if (e.target.id === "frametype") {
      const blinds = document.getElementById("blindtype");
      const blindname = blinds.selectedOptions[0].dataset.name;
      const tubetype = document.getElementById("tubetype").value;
      const controls = document.getElementById("controltype");
      const controlname = controls.selectedOptions[0].dataset.name;
      const frametype = e.target.value;
      Promise.all([
        bindFrameColour(blindname, tubetype, controlname),
        bindMesh(blindname, controlname, frametype),
        bindHandleSide(blindname, controlname, frametype),
        bindMidrail(blindname, tubetype, controlname, frametype),
      ]);

      const divMesh = document.getElementById("divMesh");
      divMesh.classList.remove("d-none");
      if (["Ultra Barrier Screen Door"].includes(frametype)) {
        divMesh.classList.add("d-none");
      }
    }

    if (e.target.id === "framecolour") {
      const tubetype = document.getElementById("tubetype").value;
      const framecolour = e.target.value;
      const divCoating = document.getElementById("divCoating");
      divCoating.classList.add("d-none");
      document.getElementById("coatingcolour").value = "";
      if (["Powder Coating"].includes(framecolour)) {
        divCoating.classList.remove("d-none");
      }
      bindCoatingType(tubetype);
    }

    if (e.target.id === "handleside") {
      const blinds = document.getElementById("blindtype");
      const blindname = blinds.selectedOptions[0].dataset.name;
      const tubetype = document.getElementById("tubetype").value;
      const controls = document.getElementById("controltype");
      const controlname = controls.selectedOptions[0].dataset.name;
      const frametype = document.getElementById("frametype").value;
      const handleside = e.target.value;
      const divHandleHeight = document.getElementById("divHandleHeight");
      const divHandleHeightMM = document.getElementById("divHandleHeightMM");
      divHandleHeight.classList.add("d-none");
      divHandleHeightMM.classList.add("d-none");
      document.getElementById("handleheight").innerHTML = "";
      if (!["Sidelight", ""].includes(handleside)) {
        divHandleHeight.classList.remove("d-none");
      }
      bindHandleHeight(blindname, tubetype, controlname, frametype);
    }

    if (e.target.id === "handleheight") {
      const handleheight = e.target.value;
      const controls = document.getElementById("controltype");
      const controlname = controls.selectedOptions[0].dataset.name;

      const divHandleHeightMM = document.getElementById("divHandleHeightMM");
      const divHandleNotes = document.getElementById("divHandleNotes");
      const lblHandleNotes = document.getElementById("lblHandleNotes");
      document.getElementById("handleheightmm").value = "";
      lblHandleNotes.innerHTML = "";
      divHandleHeightMM.classList.add("d-none");
      divHandleNotes.classList.add("d-none");
      if (["Hinged Door"].includes(controlname)) {
        if (["Keyed Lock"].includes(handleheight)) {
          lblHandleNotes.innerHTML =
            "Measurement to the centre of the tongue from bottom of door";
        }
        if (!["Non-Keyed Latch", ""].includes(handleheight)) {
          divHandleHeightMM.classList.remove("d-none");
        }
      }

      if (["Sliding Door"].includes(controlname)) {
        if (["Keyed Lock"].includes(handleheight)) {
          lblHandleNotes.innerHTML =
            "Measurement to the centre of the lock from bottom of the door";
        }
        if (!["Non-Keyed Latch", ""].includes(handleheight)) {
          divHandleHeightMM.classList.remove("d-none");
        }
      }

      if (["Keyed Lock"].includes(handleheight)) {
        divHandleNotes.classList.remove("d-none");
      }
    }

    if (e.target.id === "midrail") {
      const midrail = e.target.value;
      const divMidrailLength = document.getElementById("divMidrailLength");
      divMidrailLength.classList.add("d-none");
      document.getElementById("midraillength").value = "";
      if (["Specify"].includes(midrail)) {
        divMidrailLength.classList.remove("d-none");
      }
    }

    if (e.target.id === "petdoortype") {
      const blinds = document.getElementById("blindtype");
      const blindname = blinds.selectedOptions[0].dataset.name;
      const controls = document.getElementById("controltype");
      const controlname = controls.selectedOptions[0].dataset.name;
      const frametype = document.getElementById("frametype").value;
      bindPetDoorPosition(blindname, controlname, frametype);
    }

    if (e.target.id === "petdoorposition") {
      const petdoorposition = e.target.value;
      const divPetDorPositionW = document.getElementById("divPetDorPositionW");
      divPetDorPositionW.classList.add("d-none");
      document.getElementById("petdoorpositionw").value = "";
      if (["Specify"].includes(petdoorposition)) {
        divPetDorPositionW.classList.remove("d-none");
      }
    }
  });
  el.addEventListener("input", (e) => {
    e.target.classList.remove("is-invalid");

    if (e.target.id === "width") {
      const blinds = document.getElementById("blindtype");
      const blindname = blinds.selectedOptions[0].dataset.name;
      const tubetype = document.getElementById("tubetype").value;
      const controls = document.getElementById("controltype");
      const controlname = controls.selectedOptions[0].dataset.name;
      const width = e.target.value;
      bindFrameType(blindname, tubetype, controlname, width);
      if (
        ["Security Door"].includes(blindname) ||
        ["N/A"].includes(controlname)
      ) {
        bindFrameColour(blindname, tubetype, controlname);
      }
    }

    if (e.target.id === "notes") {
      let maxLength = 1000;
      let currentLength = e.target.value.length;
      document.querySelector("#notescount").textContent =
        `${currentLength}/${maxLength}`;
    }
  });
});

document.querySelector("#btnSubmit").addEventListener("click", (e) => {
  e.preventDefault();

  document.querySelectorAll(".form-control, .form-select").forEach((el) => {
    el.classList.remove("is-invalid");
  });

  // handlerSubmit(e.target.form, e.target.id);
  handlerSubmit(e.target.id);
});

document.querySelector("#btnCancel").addEventListener("click", (e) => {
  // window.location.href = `/order/detail?param=${HEADERID}&ordertype=${ORDERTYPE}`;
  const id = e.target.id;
  handlerCancel(id);
});
// ============================================================FUNCTIONS========================================================================
// ----------------------------------------------|| Binding Functions ||---------------------------------------
const bindDesigns = async (designid) => {
  try {
    const Name = await getItemData(
      `SELECT Name FROM Designs WHERE Id = '${designid}'`,
    );

    document.getElementById("pageTitle").innerHTML = Name;
    document.getElementById("pageAction").innerHTML = ITEMACTION;
  } catch (error) {
    console.error(error.message);
  }
};

const bindHeaders = async (headerid) => {
  try {
    const OrderId = await getItemData(
      `SELECT OrderId FROM view_order_headers WHERE OrderType IN ('Blinds', 'Door and Window', 'Furnishings') AND Id = '${headerid}'`,
    );
    const OrderNumber = await getItemData(
      `SELECT OrderNumber FROM view_order_headers WHERE OrderType IN ('Blinds', 'Door and Window', 'Furnishings') AND Id = '${headerid}'`,
    );
    const OrderName = await getItemData(
      `SELECT OrderName FROM view_order_headers WHERE OrderType IN ('Blinds', 'Door and Window', 'Furnishings') AND Id = '${headerid}'`,
    );

    const lblOrder = document.getElementById("lblOrder");
    const lblItemId = document.getElementById("lblItemId");
    const lblOrderNumber = document.getElementById("lblOrderNumber");
    const lblOrderName = document.getElementById("lblOrderName");

    lblOrder.innerHTML = OrderId;
    lblOrder.classList.add("fw-bold");

    lblItemId.innerHTML = ITEMID;
    lblItemId.classList.add("fw-bold");

    lblOrderNumber.innerHTML = OrderNumber;
    lblOrderNumber.classList.add("fw-bold");

    lblOrderName.innerHTML = OrderName;
    lblOrderName.classList.add("fw-bold");
  } catch (error) {
    console.error(error.message);
  }
};

const bindFormAction = (itemaction, id) => {
  const cardTitle = document.getElementById("cardTitle");
  const actionMap = {
    AddItem: "ADD ITEM",
    NextItem: "NEXT ITEM",
    EditItem: "EDIT ITEM ID: " + id,
    ViewItem: "VIEW ITEM ID: " + id,
    CopyItem: "COPY ITEM",
  };
  cardTitle.innerText = actionMap[itemaction] || "";
};

const bindBlinds = async () => {
  const select = document.getElementById("blindtype");
  select.innerHTML = "";

  if (!DESIGNID) return;

  try {
    const response = await fetch(`${URIMETHOD}/BindListData`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        data: {
          field: "blindtype",
          designid: DESIGNID,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      const msg = `${response.status}\n${text}`;
      throw new Error(msg);
    }

    // parsing hasil response JSON
    const result = await response.json();
    const data = result.d;

    // validasi apakah ada data
    if (!data) {
      throw new Error("No data returned from server : bindBlinds");
    }

    // render ke elemen halaman
    if (Array.isArray(data)) {
      select.innerHTML = ""; //reset

      if (data.length > 0) {
        const defaultOption = document.createElement("option");
        defaultOption.text = "";
        defaultOption.value = "";
        select.add(defaultOption);
      }

      data.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item.value;
        option.text = item.text.toUpperCase();
        option.setAttribute("data-name", item.text);
        select.add(option);
        select.classList.add("fw-bold");
      });

      if (data.length === 1) {
        // select.selectedIndex = 0;
      }
    }
  } catch (err) {
    const msg =
      ROLENAME === "Administrator"
        ? err.message
        : "Please contact our IT team at support@onlineorder.au";
    isError(msg);
  }
};

const bindTubes = async (designid, blindtype) => {
  const select = document.getElementById("tubetype");
  select.innerHTML = "";

  if (!designid || !blindtype) return;

  try {
    const response = await fetch(`${URIMETHOD}/BindListData`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        data: {
          field: "tubetype",
          designid,
          blindtype,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      const msg = `${response.status}\n${text}`;
      throw new Error(msg);
    }

    // parsing hasil response JSON
    const result = await response.json();
    const data = result.d;

    // validasi apakah ada data
    if (!data) {
      throw new Error("No data returned from server : bindTubes");
    }

    // render ke elemen halaman
    if (Array.isArray(data)) {
      select.innerHTML = ""; //reset

      if (data.length > 1) {
        const defaultOption = document.createElement("option");
        defaultOption.text = "";
        defaultOption.value = "";
        select.add(defaultOption);
      }

      data.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item.value;
        option.text = item.text.toUpperCase();
        option.setAttribute("data-name", item.text);
        select.add(option);
        select.classList.add("fw-bold");
      });

      if (data.length === 1) {
        select.selectedIndex = 0;
        const tubetype = select.options[select.selectedIndex].value;
        await handlerElementVisibility(blindtype, tubetype);
        await bindControls(designid, blindtype, tubetype);
      }
    }
  } catch (err) {
    const msg =
      ROLENAME === "Administrator"
        ? err.message
        : "Please contact our IT team at support@onlineorder.au";
    isError(msg);
  }
};

const bindControls = async (designid, blindtype, tubetype) => {
  const select = document.getElementById("controltype");
  select.innerHTML = "";

  if (!designid || !blindtype || !tubetype) return;

  try {
    const response = await fetch(`${URIMETHOD}/BindListData`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        data: {
          field: "controltype",
          designid,
          blindtype,
          tubetype,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      const msg = `${response.status}\n${text}`;
      throw new Error(msg);
    }

    // parsing hasil response JSON
    const result = await response.json();
    const data = result.d;

    // validasi apakah ada data
    if (!data) {
      throw new Error("No data returned from server : bindTubes");
    }

    // render ke elemen halaman
    if (Array.isArray(data)) {
      select.innerHTML = ""; //reset

      if (data.length > 1) {
        const defaultOption = document.createElement("option");
        defaultOption.text = "";
        defaultOption.value = "";
        select.add(defaultOption);
      }

      data.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item.value;
        option.text = item.text.toUpperCase();
        option.setAttribute("data-name", item.text);
        select.add(option);
        select.classList.add("fw-bold");
      });

      if (data.length === 1) {
        select.selectedIndex = 0;
        const blindname = await getItemData(
          `SELECT Name FROM Blinds WHERE Id = '${blindtype}'`,
        );
        const controltype = select.options[select.selectedIndex].value;
        const controlname = select.options[select.selectedIndex].dataset.name;
        const width = document.getElementById("width").value;
        const frametype = document.getElementById("frametype").value;
        await handlerElementVisibility(blindtype, tubetype, controltype);
        await Promise.all([
          bindSliding(),
          bindStacking(),
          bindTrackless(),
          bindFrameType(blindname, tubetype, controlname, width),
          bindMesh(blindname, controlname, frametype),
          bindHandleSide(blindname, controlname, frametype),
          bindLock(blindname, controlname, frametype),
          bindMidrail(blindname, tubetype, controlname, frametype),
          bindBugseal(blindname, controlname, frametype),
          bindCloser(blindname, controlname, frametype),
          bindHalf(blindname, controlname, frametype),
          bindInstall(blindname, controlname, frametype),
          bindFixing(blindname, controlname, frametype),
          bindFitted(blindname, controlname, frametype),
          bindRemoval(blindname, controlname, frametype),
          bindPetDoorType(blindname, controlname, frametype),
          bindHalf(blindname, controlname, frametype),
          bindInterlock(blindname, controlname, frametype),
          bindExtras(blindname, tubetype, controlname),
        ]);
        if (
          ["Security Door"].includes(blindname) ||
          ["N/A"].includes(controlname)
        ) {
          await Promise.all([
            bindFrameColour(blindname, tubetype, controlname),
          ]);
        }
      }
    }
  } catch (err) {
    const msg =
      ROLENAME === "Administrator"
        ? err.message
        : "Please contact our IT team at support@onlineorder.au";
    isError(msg);
  }
};

const bindSliding = () => {
  generateOption("sliding", [
    "Single Sliding Pleated",
    "Double Sliding Pleated",
  ]);
};

const bindStacking = () => {
  generateOption("stacking", [
    "Stacking - Right",
    "Stacking - Left",
    "Stacking - Split",
  ]);
};

const bindTrackless = () => {
  generateOption("trackless", ["Trackless - No"]);
};

const bindFrameType = (blindname, tubetype, controlname, width) => {
  document.getElementById("framecolour").innerHTML = "";
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Flydoor"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push("Screen Door");
      }
    }

    if (["Heavy Duty Diamond"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push("Heavy Duty Diamond");
      }
    }

    if (["Ultra Barrier"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push("Ultra Barrier Screen Door");
      }
    }
  }

  generateOption("frametype", data);
};

const bindFrameColour = (blindname, tubetype, controlname) => {
  if (!blindname) return;
  let data = [];
  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push(
        "Powder Coating",
        "TBA",
        "Apo Grey",
        "Black",
        "Bronze",
        "Brown",
        "Charcoal",
        "Dune",
        "Hawthorn Green",
        "Monument",
        "Primrose",
        "Silver",
        "Beige",
        "Surf Mist",
        "White",
        "White Birch",
        "Woodland Grey",
      );
    }

    if (["N/A"].includes(controlname)) {
      data.push(
        "White",
        "Brown",
        "Black",
        "Clear Anodised",
        "Powder Coating",
        "White Birch",
        "Primrose",
        "Monument",
      );
    }
  }

  if (["Security Door"].includes(blindname)) {
    if (["Ultra Guard"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push(
          "Apo Grey",
          "Custom Black",
          "Charcoal Satin",
          "Monument Matt",
          "Paperbark",
          "Pearl White",
          "Powder Coating",
          "Primrose",
          "Surfmist",
          "White Birch",
          "Woodland Grey",
        );
      }
    }

    if (["Ultra Wedge"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push(
          "Powder Coating",
          "TBC",
          "Apo Grey",
          "Beige",
          "Bicrh White",
          "Black",
          "Chharcoal",
          "Monument",
          "Primrose",
          "Silver",
          "Surfmist",
          "White",
          "Woodland Grey",
        );
      }
    }

    if (["SSS"].includes(tubetype)) {
      if (["Sliding Door", "Hinged Door"].includes(controlname)) {
        data.push(
          "TBC",
          "Apo Grey",
          "Bronze",
          "Brown",
          "Charcoal",
          "Clear Anodised",
          "Dune",
          "Mist Green",
          "Pebble",
          "Primrose",
          "Stone Beige",
          "White Birch",
          "Woodland Grey",
          "Paperbark",
        );
      }
    }
  }
  generateOption("framecolour", data);
};

const bindCoatingType = (tubetype) => {
  let data = [];

  if (["Retractable Pleated"].includes(tubetype)) {
    data.push("Duralloy Colours");
  } else {
    data.push(
      "Dulux Standard / Duralloy / Surreal Effect",
      "Dulux Precious / D1000 / Duratec Zeus",
      "Dulux Alphatec",
      "Dulux Duratec Eternity / Electro",
      "Dulux Duratec Elements",
      "Dulux Duratex Intensity",
    );
  }
  generateOption("coatingtype", data);
};

const bindMesh = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push(
        "Fibreglass Mesh",
        "Aluminium Mesh",
        "Pawproof Mesh  ",
        "Stainless Steel Mesh",
        "Ultra Barrier Mesh",
      );
    }
  }
  generateOption("meshtype", data);
};

const bindHandleSide = (blindname, controlname, frametype) => {
  document.getElementById("handleheight").innerHTML = "";
  if (!blindname) return;
  let data = [];

  data.push("Left", "Right");
  generateOption("handleside", data);
};

const bindHandleHeight = (blindname, tubetype, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door", "Security Door"].includes(blindname)) {
    if (["Flydoor"].includes(tubetype)) {
      data.push("Non-Keyed Latch", "Keyed Lock");
    } else {
      if (["Sliding Door"].includes(controlname)) {
        data.push("Handle Height to Centre of Lock");
      }
      if (["Hinged Door"].includes(controlname)) {
        data.push("Centre of Tongue");
      }
    }
  }

  generateOption("handleheight", data);
};

const bindLock = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Hinged Door"].includes(controlname)) {
      data.push("Black", "Brown", "Primrose", "Beige", "White", "White Birch");
    }
  }
  generateOption("lockcolour", data);
};

const bindMidrail = (blindname, tubetype, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Heavy Duty Diamond", "Ultra Barrier"].includes(tubetype)) {
      data.push("No Midrail", "Specify", "Midrail to Centre");
    } else {
      if (["Sliding Door"].includes(controlname)) {
        data.push(
          "No Midrail",
          "Standard Midrail to Centre",
          "Standard Mid Rail Specify",
        );

        if (!frametype.includes("Screen Door")) {
          data.push(
            "Ultra Barrier Mid Rail to Centre",
            "Ultra Barrier Mid Rail Specify",
          );
        }
      }
      if (["Hinged Door"].includes(controlname)) {
        data.push(
          "No Midrail",
          "Vista Mid Rail Specify",
          "Vista Mid Rail to Centre",
        );

        if (frametype.includes("Screen Door")) {
          data.push("Standard Mid rail Specify", "Standard Midrail to Centre");
        }
      }
    }
  }

  if (["Security Door"].includes(blindname)) {
    if (["Sliding Door"].includes(controlname)) {
      data.push("No Midrail", "Specify", "Midrail to Centre");
    }
    if (["Hinged Door"].includes(controlname)) {
      data.push("Midrail to Centre", "No Midrail", "Specify");
    }
  }
  generateOption("midrail", data);
};

const bindBugseal = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door", "Security Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push(
        "No Bug Seal",
        "Bug Seal - Short (Thin)",
        "Bug Seal - Long (Wide)",
      );
    }
  }
  generateOption("bugseal", data);
};

const bindCloser = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door", "Security Door"].includes(blindname)) {
    if (["Hinged Door"].includes(controlname)) {
      data.push(
        "No Closer",
        "Closer - Beige",
        "Closer - Birch",
        "Closer - Black",
        "Closer - White",
      );
    }
  }
  generateOption("closer", data);
};

const bindInstall = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push(
        "Installation Safety Door",
        "Installation Screen Door",
        "Pick up",
      );
    }
  }
  generateOption("install", data);
};

const bindFixing = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Hinged Door"].includes(controlname)) {
      data.push("Timber", "Concrete", "Steel", "Aluminium", "Not Specified");
    }
  }
  generateOption("fixing", data);
};

const bindFitted = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Hinged Door"].includes(controlname)) {
      data.push(
        "Standard Fit",
        "Standard Fit (C)",
        "Standard Fit 3 PT (C)",
        "Standard Fit 3 PT (T)",
        "Supply Only",
      );
    }
  }
  generateOption("fitted", data);
};

const bindRemoval = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Hinged Door"].includes(controlname)) {
      data.push("No Removal", "Removal Only", "Removal and Disposal");
    }
  }
  generateOption("remove", data);
};

const bindPetDoorType = (blindname, controlname, frametype) => {
  document.getElementById("petdoorposition").innerHTML = "";
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door"].includes(controlname)) {
      data.push(
        "Pet Dr Small - Black",
        "Pet Dr Small - White",
        "Pet Dr Small - Primrose",
        "Pet Dr Medium - Black",
        "Pet Dr Medium - Primrose",
        "Pet Dr Medium - White",
        "Pet Dr Large - Black",
        "Pet Dr Large - Primrose",
        "Pet Dr Large - White",
      );
    }
    if (["Hinged Door"].includes(controlname)) {
      data.push(
        "Pet Dr Small - Black",
        "Pet Dr Small - White",
        "Pet Dr Small - Primrose",
        "Pet Dr Medium - Black",
        "Pet Dr Medium - Primrose",
        "Pet Dr Medium - White",
        "Pet Dr Large - Black",
        "Pet Dr Large - Primrose",
        "Pet Dr Large - White",
      );
    }
  }
  generateOption("petdoortype", data);
};

const bindPetDoorPosition = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push("Left", "Centre", "Right", "Specify");
    }
  }
  generateOption("petdoorposition", data);
};

const bindHalf = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door", "Hinged Door"].includes(controlname)) {
      data.push(
        "Black - 1/2 Panel",
        "Bronze - 1/2 Panel",
        "Brown - 1/2 Panel",
        "Hawthorn Green - 1/2 Panel",
        "Primrose - 1/2 Panel",
        "Silver - 1/2 Panel",
        "Stone Beige - 1/2 Panel",
        "White - 1/2 Panel",
        "White Birch - 1/2 Panel",
      );
    }
  }
  generateOption("half", data);
};

const bindInterlock = (blindname, controlname, frametype) => {
  if (!blindname) return;
  let data = [];

  if (["Basic Door", "Safety Door"].includes(blindname)) {
    if (["Sliding Door"].includes(controlname)) {
      data.push(
        "Door Interlock Large (2)",
        "Door Interlock Flat (3)",
        "Door Interlock Small (1)",
        "Door Interlock F (4)",
        "Triple lock Slider Charge (Fitted in Factory)",
      );
    }
    if (["Hinged Door"].includes(controlname)) {
      data.push(
        "Hinges X 3",
        "Hinges x 4",
        "Stop Bead Additional",
        "Track Jamb Adaptor Long",
        "Track Jamb Adaptor Short",
        "Safety Door Deadlock - Without Barrel - Supply Only",
        "Safety Door Deadlock With Barrel (Supply Only)",
        "Triple Lock Hinged Charge",
      );
    }
  }

  if (["Security Door"].includes(blindname)) {
    if (["Sliding Door"].includes(controlname)) {
      data.push(
        "Door Interlock Large (2)",
        "Door Interlock Flat (3)",
        "Door Interlock Small (1)",
        "Door Interlock F (4)",
      );
    }
    if (["Hinged Door"].includes(controlname)) {
      data.push(
        "Stop Bead Additional",
        "Track Jamb Adaptor Long",
        "Track Jamb Adaptor Short",
      );
    }
  }
  generateOption("interlock", data);
};

let extrasState = [];
const extrasRef = { current: null };
let uidCounter = 0;
const nextUid = () => `ext_${++uidCounter}_${Date.now()}`;
const bindExtras = (blindname, tubetype, controlname) => {
  if (!blindname) return;
  let list = [];
  const isBasicDoor = blindname === "Basic Door";
  const isSafetyDoor = blindname === "Safety Door";
  const isSecurityDoor = blindname === "Security Door";
  const isHinged = controlname === "Hinged Door";
  const isSliding = controlname === "Sliding Door";

  // if (["Basic Door", "Safety Door", "Security Door"].includes(blindname)) {
  //   if (!["SSS"].includes(tubetype)) {
  //     if (["Sliding Door", "Hinged Door", "N/A"].includes(controlname)) {
  //       if (["Hinged Door"].includes(controlname)) {
  //         list.push({ name: "Push to Go", unit: "Qty" });
  //       }
  //       list.push(
  //         { name: "Closer Hingled", unit: "Qty" },
  //         { name: "Bug Seal with Short Fur", unit: "mm" },
  //         { name: "Bug Seal with Long Fur", unit: "mm" },
  //         { name: "Bead Stop", unit: "mm" },
  //         { name: "Magnetic Sliding Latch", unit: "Qty" },
  //         { name: "Latch - Hinged", unit: "Qty" },
  //         { name: "Lock - Hinged", unit: "Qty" },
  //         { name: "Lock - Sliding", unit: "Qty" },
  //         { name: "Barrel Lock with Keys", unit: "Qty" },
  //         { name: "Barrel (Short) Lock with Keys", unit: "Qty" },
  //         { name: "Triple Lock Upgrade", unit: "Qty" },
  //         { name: "Bolt Patio Lockable", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (190mm x 240mm)", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (225mm x 350mm)", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (260mm x 400mm)", unit: "Qty" },
  //         { name: "Mesh Magic Restorer", unit: "Qty" },
  //         { name: "Striker Plate Extension", unit: "Qty" },
  //         { name: "Hinge", unit: "Qty" },
  //         { name: "Wheels, Standard", unit: "Qty" },
  //         { name: "Wheels, Security", unit: "Qty" },
  //         { name: "Track - Pip (ST11)", unit: "mm" },
  //         { name: "Track - U Channel (20x25x20)", unit: "mm" },
  //         { name: "Track - J (HD1) - 20mm x 13mm", unit: "mm" },
  //         { name: "Track - W (ST8) - 25mm x 25mm", unit: "mm" },
  //         { name: "Track - H Offset (ST4) - 28mm x 28mm", unit: "mm" },
  //         { name: "Jamb Adaptor - Standard Leg", unit: "mm" },
  //         { name: "Jamb Adaptor  - Long Leg", unit: "mm" },
  //         { name: "Interlock Type 1 (offset 3 mm)", unit: "mm" },
  //         { name: "Interlock Type 2 (offset 5 mm)", unit: "mm" },
  //         { name: "Interlock Type 3 (flat)", unit: "mm" },
  //         { name: "Interlock Type 4 (F)", unit: "mm" },
  //         { name: "Angle 25 x 50mm", unit: "mm" },
  //         { name: "Angle 20 x 40mm", unit: "mm" },
  //         { name: "Angle 20 x 25mm", unit: "mm" },
  //         { name: "Angle 12 x 25mm", unit: "mm" },
  //         { name: "Angle 12 x 20mm", unit: "mm" },
  //         { name: "Angle 12 x 12mm", unit: "mm" },
  //         { name: "J Bead ", unit: "mm" },
  //         { name: "Packer Hinged - Aluminium 1mm or 2mm", unit: "Qty" },
  //         { name: "Packer Hinged - Plastic 2mm or 4mm", unit: "Qty" },
  //       );
  //     }
  //   }
  // }

  // if (["Security Door"].includes(blindname)) {
  //   if (["SSS"].includes(tubetype)) {
  //     if (["Sliding Door", "Hinged Door"].includes(controlname)) {
  //       if (["Hinged Door"].includes(controlname)) {
  //         list.push({ name: "Push to Go", unit: "Qty" });
  //       }
  //       list.push(
  //         { name: "Closer Hingled", unit: "Qty" },
  //         { name: "Bug Seal with Short Fur", unit: "mm" },
  //         { name: "Bug Seal with Long Fur", unit: "mm" },
  //         { name: "Bead Stop", unit: "mm" },
  //         { name: "Bolt Patio Lockable", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (190mm x 240mm)", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (225mm x 350mm)", unit: "Qty" },
  //         { name: "Doggie Door - Perspex (260mm x 400mm)", unit: "Qty" },
  //         { name: "Mesh Magic Restorer", unit: "Qty" },
  //         { name: "Striker Plate Extension", unit: "Qty" },
  //         { name: "Track - Pip (ST11)", unit: "mm" },
  //         { name: "Track - U Channel (20x25x20)", unit: "mm" },
  //         { name: "Track - J (HD1) - 20mm x 13mm", unit: "mm" },
  //         { name: "Track - W (ST8) - 25mm x 25mm", unit: "mm" },
  //         { name: "Track - H Offset (ST4) - 28mm x 28mm", unit: "mm" },
  //         { name: "Jamb Adaptor - Standard Leg", unit: "mm" },
  //         { name: "Jamb Adaptor  - Long Leg", unit: "mm" },
  //         { name: "Interlock Type 1 (offset 3 mm)", unit: "mm" },
  //         { name: "Interlock Type 2 (offset 5 mm)", unit: "mm" },
  //         { name: "Interlock Type 3 (flat)", unit: "mm" },
  //         { name: "Interlock Type 4 (F)", unit: "mm" },
  //         { name: "Angle 25 x 50mm", unit: "mm" },
  //         { name: "Angle 20 x 40mm", unit: "mm" },
  //         { name: "Angle 20 x 25mm", unit: "mm" },
  //         { name: "Angle 12 x 25mm", unit: "mm" },
  //         { name: "Angle 12 x 20mm", unit: "mm" },
  //         { name: "Angle 12 x 12mm", unit: "mm" },
  //         { name: "Packer Hinged - Aluminium 1mm or 2mm", unit: "Qty" },
  //         { name: "Packer Hinged - Plastic 2mm or 4mm", unit: "Qty" },
  //       );
  //     }
  //   }
  // }

  list.push(
    { name: "Closer Hingled", unit: "Qty" },
    { name: "Bug Seal with Short Fur", unit: "mm" },
    { name: "Bug Seal with Long Fur", unit: "mm" },
    { name: "Bead Stop", unit: "mm" },
    { name: "Triple Lock Upgrade", unit: "Qty" },
    { name: "Bolt Patio Lockable", unit: "Qty" },
    { name: "Doggie Door - Perspex (190mm x 240mm)", unit: "Qty" },
    { name: "Doggie Door - Perspex (225mm x 350mm)", unit: "Qty" },
    { name: "Doggie Door - Perspex (260mm x 400mm)", unit: "Qty" },
    { name: "Mesh Magic Restorer", unit: "Qty" },
    { name: "Angle 25 x 50mm", unit: "mm" },
    { name: "Angle 20 x 40mm", unit: "mm" },
    { name: "Angle 20 x 25mm", unit: "mm" },
    { name: "Angle 12 x 25mm", unit: "mm" },
    { name: "Angle 12 x 20mm", unit: "mm" },
    { name: "Angle 12 x 12mm", unit: "mm" },
    { name: "Packer Hinged - Aluminium 1mm or 2mm", unit: "Qty" },
    { name: "Packer Hinged - Plastic 2mm or 4mm", unit: "Qty" },
  );

  if (isBasicDoor) {
    list.push(
      { name: "Magnetic Sliding Latch", unit: "Qty" },
      { name: "Latch - Hinged", unit: "Qty" },
      { name: "Wheels, Standard", unit: "Qty" },
      { name: "J Bead ", unit: "mm" },
    );
  }

  if (isSafetyDoor) {
    list.push(
      { name: "Lock - Hinged", unit: "Qty" },
      { name: "Lock - Sliding", unit: "Qty" },
      { name: "Barrel (Short) Lock with Keys", unit: "Qty" },
      { name: "Striker Plate Extension", unit: "Qty" },
      { name: "Wheels, Standard", unit: "Qty" },
      { name: "J Bead ", unit: "mm" },
    );
  }

  if (isSecurityDoor) {
    list.push(
      { name: "Lock - Hinged", unit: "Qty" },
      { name: "Lock - Sliding", unit: "Qty" },
      { name: "Barrel Lock with Keys", unit: "Qty" },
      { name: "Triple Lock Upgrade", unit: "Qty" },
      { name: "Striker Plate Extension", unit: "Qty" },
      { name: "Wheels, Security", unit: "Qty" },
    );
  }

  if (isHinged) {
    list.push({ name: "Hinge", unit: "Qty" });
  }

  if (isSliding) {
    list.push(
      { name: "Track - Pip (ST11)", unit: "mm" },
      { name: "Track - U Channel (20x25x20)", unit: "mm" },
      { name: "Track - J (HD1) - 20mm x 13mm", unit: "mm" },
      { name: "Track - W (ST8) - 25mm x 25mm", unit: "mm" },
      { name: "Track - H Offset (ST4) - 28mm x 28mm", unit: "mm" },
      { name: "Jamb Adaptor - Standard Leg", unit: "mm" },
      { name: "Jamb Adaptor  - Long Leg", unit: "mm" },
      { name: "Interlock Type 1 (offset 3 mm)", unit: "mm" },
      { name: "Interlock Type 2 (offset 5 mm)", unit: "mm" },
      { name: "Interlock Type 3 (flat)", unit: "mm" },
      { name: "Interlock Type 4 (F)", unit: "mm" },
    );
  }

  applyToSelect({
    selector: "#extras",
    list,
    getState: () => extrasState,
    setState: (val) => (extrasState = val),
    render: (state) =>
      renderDynamic({
        containerId: "extrasContainer",
        state,
        setState: (val) => (extrasState = val),
      }),
    instanceRef: extrasRef,
  });
};

const bindItemOrders = async (itemid) => {
  try {
    if (!itemid) return;

    const res = await fetch(`${URIMETHOD}/BindItemOrder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ itemid }),
    });

    if (!res.ok) {
      const msg =
        ROLENAME === "Administrator"
          ? `${res.status} - ${res.statusText}`
          : "Please contact our IT team at support@onlineorder.au";
      throw isError(msg);
    }

    const response = await res.json();
    const data = response.d;

    if (!data || data.length === 0) {
      throw isError("No data returned from server : bindItemOrders");
    }

    for (const item of data) {
      await bindBlinds(item.DesignId);
      await bindTubes(item.DesignId, item.BlindId);
      await bindControls(item.DesignId, item.BlindId, item.TubeType);
      await handlerElementVisibility(
        item.BlindId,
        item.TubeType,
        item.KitId,
        item,
      );
      await Promise.all([
        bindSliding(),
        bindStacking(),
        bindTrackless(),
        bindFrameType(
          item.BlindName,
          item.TubeType,
          item.ControlType,
          item.Width,
        ),
        bindFrameColour(item.BlindName, item.TubeType, item.ControlType),
        bindCoatingType(item.TubeType),
        bindMesh(item.BlindName, item.ControlType, item.FrameType),
        bindHandleSide(item.BlindName, item.ControlType, item.FrameType),
        bindHandleHeight(
          item.BlindName,
          item.TubeType,
          item.ControlType,
          item.FrameType,
        ),
        bindLock(item.BlindName, item.ControlType, item.FrameType),
        bindMidrail(
          item.BlindName,
          item.TubeType,
          item.ControlType,
          item.FrameType,
        ),
        bindBugseal(item.BlindName, item.ControlType, item.FrameType),
        bindCloser(item.BlindName, item.ControlType, item.FrameType),
        bindHalf(item.BlindName, item.ControlType, item.FrameType),
        bindInstall(item.BlindName, item.ControlType, item.FrameType),
        bindFixing(item.BlindName, item.ControlType, item.FrameType),
        bindFitted(item.BlindName, item.ControlType, item.FrameType),
        bindRemoval(item.BlindName, item.ControlType, item.FrameType),
        bindPetDoorType(item.BlindName, item.ControlType, item.FrameType),
        bindPetDoorPosition(item.BlindName, item.ControlType, item.FrameType),
        bindHalf(item.BlindName, item.ControlType, item.FrameType),
        bindInterlock(item.BlindName, item.ControlType, item.FrameType),
        bindExtras(item.BlindName, item.TubeType, item.ControlType),
      ]);
      if (["Security Door"].includes(item.BlindName)) {
        await Promise.all([
          bindFrameColour(item.BlindName, item.TubeType, item.ControlType),
        ]);
      }
      await Promise.all([handlerSetElementValues(item)]);
    }

    return true; // ✅ success
  } catch (error) {
    console.error("bindItemOrder error:", error);
    throw error;
  }
};
// ----------------------------------------------|| Handler Functions ||---------------------------------------
const handlerSetDefaultValues = () => {
  if (ITEMACTION == "AddItem") {
    document.getElementById("meshtype").value = "Fibreglass Mesh";
  }
};

const handlerElementVisibility = async (
  blindtype,
  tubetype,
  controltype,
  item,
) => {
  try {
    const lblItemId = document.getElementById("lblItemId");
    const divTubeType = document.getElementById("divTubeType");
    const divControlType = document.getElementById("divControlType");
    const divFormDetail = document.getElementById("divFormDetail");
    const divMounting = document.getElementById("divMounting");
    const divWidthMid = document.getElementById("divWidthMid");
    const divWidthBot = document.getElementById("divWidthBot");
    const divSliding = document.getElementById("divSliding");
    const divStacking = document.getElementById("divStacking");
    const divTrackless = document.getElementById("divTrackless");
    const lblFrame = document.getElementById("lblFrame");
    const divFrameType = document.getElementById("divFrameType");
    const divFrameColour = document.getElementById("divFrameColour");
    const divCoating = document.getElementById("divCoating");
    const divMesh = document.getElementById("divMesh");
    const divHandle = document.getElementById("divHandle");
    const divHandleHeight = document.getElementById("divHandleHeight");
    const divHandleHeightMM = document.getElementById("divHandleHeightMM");
    const divHandleNotes = document.getElementById("divHandleNotes");
    const lblHandleNotes = document.getElementById("lblHandleNotes");
    const divInswing = document.getElementById("divInswing");
    const divLockColour = document.getElementById("divLockColour");
    const divKeyed = document.getElementById("divKeyed");
    const divMidrail = document.getElementById("divMidrail");
    const divMidrailLength = document.getElementById("divMidrailLength");
    const divBugseal = document.getElementById("divBugseal");
    const divCloser = document.getElementById("divCloser");
    const lblCloser = document.getElementById("lblCloser");
    const divInstall = document.getElementById("divInstall");
    const divFixing = document.getElementById("divFixing");
    const divFitted = document.getElementById("divFitted");
    const divRemove = document.getElementById("divRemove");
    const divPetDor = document.getElementById("divPetDor");
    const divPetDorPositionW = document.getElementById("divPetDorPositionW");
    const divHalf = document.getElementById("divHalf");
    const divInterlock = document.getElementById("divInterlock");
    const lblInterlock = document.getElementById("lblInterlock");
    const divExtras = document.getElementById("divExtras");
    const divMarkUp = document.getElementById("divMarkUp");
    const btnSubmit = document.querySelector("#btnSubmit");
    // return;
    lblItemId.classList.add("d-none");
    divTubeType.classList.add("d-none");
    divControlType.classList.add("d-none");
    divFormDetail.classList.add("d-none");
    divMounting.classList.add("d-none");
    divWidthMid.classList.add("d-none");
    divWidthBot.classList.add("d-none");
    divSliding.classList.add("d-none");
    divStacking.classList.add("d-none");
    divTrackless.classList.add("d-none");
    lblFrame.innerHTML = "Grille";
    divFrameType.classList.add("d-none");
    divFrameColour.classList.add("d-none");
    divCoating.classList.add("d-none");
    divMesh.classList.add("d-none");
    divHandle.classList.add("d-none");
    divHandleHeight.classList.add("d-none");
    divHandleHeightMM.classList.add("d-none");
    divHandleNotes.classList.add("d-none");
    lblHandleNotes.innerHTML = "";
    divInswing.classList.add("d-none");
    divLockColour.classList.add("d-none");
    divKeyed.classList.add("d-none");
    divMidrail.classList.add("d-none");
    divMidrailLength.classList.add("d-none");
    divBugseal.classList.add("d-none");
    divCloser.classList.add("d-none");
    lblCloser.innerHTML = "Closer";
    divInstall.classList.add("d-none");
    divFixing.classList.add("d-none");
    divFitted.classList.add("d-none");
    divRemove.classList.add("d-none");
    divPetDor.classList.add("d-none");
    divPetDorPositionW.classList.add("d-none");
    divHalf.classList.add("d-none");
    divInterlock.classList.add("d-none");
    lblInterlock.innerHTML = "interlocks and options";
    divExtras.classList.add("d-none");
    divMarkUp.classList.add("d-none");
    btnSubmit.classList.add("d-none");

    if (!blindtype) return;
    divTubeType.classList.remove("d-none");
    const blindname = await getItemData(
      `SELECT Name FROM Blinds WHERE Id='${blindtype}'`,
    );

    if (!tubetype) return;
    divControlType.classList.remove("d-none");

    if (!controltype) return;
    divFormDetail.classList.remove("d-none");
    const controlname = await getItemData(
      `SELECT ControlType FROM HardwareKits WHERE Id='${controltype}'`,
    );

    if (controlname == "N/A") {
      divControlType.classList.add("d-none");
    }

    if (["Flydoor", "Heavy Duty Diamond", "Ultra Barrier"].includes(tubetype)) {
      divFrameType.classList.remove("d-none");
      divFrameColour.classList.remove("d-none");
      divMesh.classList.remove("d-none");
      divKeyed.classList.remove("d-none");
      if (["Heavy Duty Diamond", "Ultra Barrier"].includes(tubetype)) {
        divHandle.classList.remove("d-none");
        divMidrail.classList.remove("d-none");
      }
      divPetDor.classList.remove("d-none");
      divBugseal.classList.remove("d-none");
      // divHalf.classList.remove("d-none");
      // divInstall.classList.remove("d-none");
      divExtras.classList.remove("d-none");

      if (["Hinged Door"].includes(controlname)) {
        // divInterlock.classList.remove("d-none");
        divWidthMid.classList.remove("d-none");
        divWidthBot.classList.remove("d-none");
        lblInterlock.innerHTML = "Adaptors and options";
        divInswing.classList.remove("d-none");
        divLockColour.classList.remove("d-none");
        divCloser.classList.remove("d-none");
        // divFixing.classList.remove("d-none");
        // divFitted.classList.remove("d-none");
        // divRemove.classList.remove("d-none");
      }
    }

    if (["Ultra Guard", "Ultra Wedge", "SSS"].includes(tubetype)) {
      lblFrame.innerHTML = "Frame Colour";
      divFrameColour.classList.remove("d-none");
      divHandle.classList.remove("d-none");
      divKeyed.classList.remove("d-none");
      divMidrail.classList.remove("d-none");
      divBugseal.classList.remove("d-none");
      lblInterlock.innerHTML = "Interlocks";
      divExtras.classList.remove("d-none");

      if (["Hinged Door"].includes(controlname)) {
        // divInterlock.classList.remove("d-none");
        divWidthMid.classList.remove("d-none");
        divWidthBot.classList.remove("d-none");
        lblInterlock.innerHTML = "Adaptors";
        divCloser.classList.remove("d-none");
        lblCloser.innerHTML = "Door Closure";
      }
    }

    if (["Retractable Pleated"].includes(tubetype)) {
      divSliding.classList.remove("d-none");
      divStacking.classList.remove("d-none");
      divTrackless.classList.remove("d-none");
      lblFrame.innerHTML = "Frame Colour";
      divFrameColour.classList.remove("d-none");
      // divExtras.classList.remove("d-none");
    }

    if (item) {
      if (["Ultra Barrier Screen Door"].includes(item.FrameType)) {
        divMesh.classList.add("d-none");
      }

      if (["Powder Coating"].includes(item.FrameColour)) {
        divCoating.classList.remove("d-none");
      }

      if (["Heavy Duty Diamond", "Ultra Barrier"].includes(item.TubeType)) {
        divMidrail.classList.remove("d-none");
      }

      if (!["Sidelight", ""].includes(item.Brace)) {
        divHandleHeight.classList.remove("d-none");
      }

      if (["Hinged Door"].includes(item.ControlType)) {
        if (["Keyed Lock"].includes(item.SlatSize)) {
          lblHandleNotes.innerHTML =
            "Measurement to the centre of the tongue from bottom of door";
        }
        if (!["Non-Keyed Latch", ""].includes(item.SlatSize)) {
          divHandleHeightMM.classList.remove("d-none");
        }
      }

      if (["Sliding Door"].includes(item.ControlType)) {
        if (["Keyed Lock"].includes(item.SlatSize)) {
          lblHandleNotes.innerHTML =
            "Measurement to the centre of the lock from bottom of the door";
        }

        if (!["Non-Keyed Latch", ""].includes(item.SlatSize)) {
          divHandleHeightMM.classList.remove("d-none");
        }
      }

      if (["Keyed Lock"].includes(item.SlatSize)) {
        divHandleNotes.classList.remove("d-none");
      }

      if (["Specify"].includes(item.TrackColour)) {
        divPetDorPositionW.classList.remove("d-none");
      }

      if (["Specify"].includes(item.MidrailCritical)) {
        divMidrailLength.classList.remove("d-none");
      }
    }

    if (MARKUPACCESS === "True") divMarkUp.classList.remove("d-none");

    if (["AddItem", "EditItem", "CopyItem"].includes(ITEMACTION)) {
      btnSubmit.classList.remove("d-none");
    } else if (ITEMACTION === "ViewItem") {
      btnSubmit.classList.remove("d-none");
      if (ROLENAME !== "Administrator") btnSubmit.classList.add("d-none");
    }
  } catch (error) {
    const msg =
      ROLENAME === "Administrator"
        ? error.message
        : "Please contact our IT team at support@onlineorder.au";
    isError(msg);
  }
};

const handlerSubmit = async (button) => {
  try {
    // return alert(button);
    document.getElementById(button).innerHTML = "Processing...";
    swalLoadingShow("Please wait while we save the data.");
    const fields = [
      "blindtype",
      "tubetype",
      "controltype",
      "qty",
      "room",
      "mounting",
      "width",
      "widthmid",
      "widthbot",
      "drop",
      "sliding",
      "stacking",
      "trackless",
      "frametype",
      "framecolour",
      "coatingtype",
      "coatingcolour",
      "meshtype",
      "handleside",
      "handleheight",
      "handleheightmm",
      "inswing",
      "lockcolour",
      "keyed",
      "midrail",
      "midraillength",
      "bugseal",
      "closer",
      "install",
      "fixing",
      "fitted",
      "remove",
      "petdoortype",
      "petdoorposition",
      "petdoorpositionw",
      "half",
      "interlock",
      "extras",
      "notes",
      "markup",
    ];

    const container = getById("extrasContainer");
    const rows = container ? container.querySelectorAll(".dynamic-row") : [];

    const cleanExtras = Array.from(rows).map((row) => {
      const uid = row.dataset.uid;
      const nameInput = row.querySelector("input[readonly]");
      const valInput = row.querySelector(".dynamic-value");
      const unitSpan = row
        .querySelector(".input-group")
        ?.querySelector(".input-group-text");

      const stateItem = (extrasState || []).find((x) => x.uid === uid);
      const itemName = stateItem?.name ?? nameInput?.value ?? "";

      const payloadItem = {
        name: itemName,
        unit:
          stateItem?.unit ??
          unitSpan?.dataset?.unit ??
          unitSpan?.textContent?.trim() ??
          "Qty",
        value: valInput ? valInput.value : (stateItem?.value ?? ""),
      };

      row.querySelectorAll(".dynamic-extra-field").forEach((el) => {
        const key = el.dataset.field;
        if (key) {
          payloadItem[key] = el.value ?? "";
        }
      });

      return payloadItem;
    });

    console.log("cleanExtras:", cleanExtras);

    const formData = {
      headerid: HEADERID,
      ordertype: ORDERTYPE,
      itemaction: ITEMACTION,
      itemid: ITEMID,
      designid: DESIGNID,
      loginid: LOGINID,
    };

    formData["extras"] = JSON.stringify(cleanExtras);

    fields.forEach((field) => {
      if (field === "extras") return; // skip

      formData[field] = document.getElementById(field).value;
    });

    // return console.table(formData);

    const response = await fetch(URIMETHOD + "/Submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ data: formData }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${response.status}\n${errorText}`);
    }

    const result = await response.json();
    const res = result.d || result;

    if (res.error) {
      await isWarning(res.error.message?.toUpperCase());
      const field = document.getElementById(res.error.field);
      if (field) {
        field.classList.add("is-invalid");
      }
    }
    if (res.success) {
      await isSuccess(res.message);
      window.location.href = res.url;
    }
  } catch (error) {
    catchMessages(error.message);
  } finally {
    document.getElementById(button).innerHTML = "Save Changes";
  }
};

const handlerCancel = async (button) => {
  try {
    // return alert(button);
    getById(button).innerHTML = "Waiting...";

    const response = await fetch(URIMETHOD + "/Cancel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        headerid: HEADERID,
        ordertype: ORDERTYPE,
        rolename: ROLENAME,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${response.status}\n${errorText}`);
    }

    const data = await response.json();
    const res = data.d || data;

    if (res.error) {
      throw new Error(res.message);
    }

    if (res.warning) {
      await isWarning(res.message?.toUpperCase());
      const field = getById(res.field);
      if (field) {
        field.classList.add("is-invalid");
      }
    }

    if (res.success) {
      // await isSuccess(res.message);
      window.location.href = res.url;
    }
  } catch (error) {
    const msg = `handlerCancel: ${error.message}`;
    catchMessages(msg);
  } finally {
    getById(button).innerHTML = "Cancel";
  }
};

const handlerSetElementValues = (itemData) => {
  const mapping = {
    blindtype: "BlindId",
    tubetype: "TubeType",
    controltype: "KitId",
    qty: "Qty",
    room: "Location",
    mounting: "Mounting",
    width: "Width",
    widthmid: "WidthMiddle",
    widthbot: "WidthBottom",
    drop: "Drop",
    sliding: "BottomTrackType",
    stacking: "StackPosition",
    trackless: "TilterPosition",
    frametype: "FrameType",
    framecolour: "FrameColour",
    coatingtype: "FrameLeft",
    coatingcolour: "FrameRight",
    meshtype: "MeshType",
    handleside: "Brace",
    handleheight: "SlatSize",
    handleheightmm: "SlatQty",
    inswing: "PortHole",
    lockcolour: "PlungerPin",
    keyed: "Batten",
    midrail: "MidrailCritical",
    midraillength: "MidrailHeight1",
    bugseal: "FlatType",
    closer: "ChildSafe",
    install: "BracketCover",
    fixing: "Fitting",
    fitted: "Cleat",
    remove: "BracketExtension",
    petdoortype: "TrackType",
    petdoorposition: "TrackColour",
    petdoorpositionw: "WandPosition",
    half: "AcornPlasticColour",
    interlock: "Accessory",
    notes: "Notes",
    markup: "MarkUp",
  };

  // 1. set normal fields
  Object.entries(mapping).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;

    let value = itemData[key];

    if (id === "markup" && value === 0) value = "";

    el.value = value ?? "";

    if (el.value === "0") el.value = "";
  });

  const applyDynamicFromData = ({
    jsonString,
    getState,
    setState,
    selectId,
    containerId,
  }) => {
    let rawData = [];

    try {
      rawData = jsonString ? JSON.parse(jsonString) : [];
    } catch (e) {
      console.error("Invalid JSON", e);
      rawData = [];
    }

    // Pastikan setiap item hasil load punya uid unik (dan pertahankan uid jika sudah ada)
    const normalizedData = (Array.isArray(rawData) ? rawData : []).map(
      (item) => ({
        ...item,
        uid: item.uid || nextUid(),
        name: item.name,
        unit: item.unit || "Qty",
        value: item.value ?? "",
      }),
    );

    setState(normalizedData);

    const selectEl = document.getElementById(selectId);
    const ts = selectEl && selectEl.tomselect ? selectEl.tomselect : null;

    if (ts) {
      // Bersihkan item terpilih sebelumnya tanpa menghapus opsi master
      const currentItems = [...ts.items];
      currentItems.forEach((val) => {
        ts.removeItem(val, true);
        if (ts.options[val]?.isInstance) {
          ts.removeOption(val);
        }
      });

      // Daftarkan tiap baris sebagai chip ber-uid unik agar bisa dihapus satu per satu
      normalizedData.forEach((item) => {
        const cleanName = (item.name || "").trim();
        if (!cleanName) return;

        // Pastikan opsi master tetap ada jika belum terdaftar
        if (!ts.options[cleanName]) {
          ts.addOption({
            value: cleanName,
            text: cleanName.toUpperCase(),
            realName: cleanName,
            unit: item.unit,
            isInstance: false,
          });
        }

        ts.addOption({
          value: item.uid,
          text: cleanName.toUpperCase(),
          realName: cleanName,
          unit: item.unit,
          isInstance: true,
        });

        ts.addItem(item.uid, true);
      });

      ts.refreshOptions(false);
    }

    renderDynamic({
      containerId: containerId,
      state: normalizedData,
      getState,
      setState,
    });
  };

  const dynamicFields = [
    {
      key: "AdditionalMotor",
      getState: () => extrasState,
      setState: (val) => (extrasState = val),
      selectId: "extras",
      containerId: "extrasContainer",
    },
  ];

  dynamicFields.forEach((field) => {
    applyDynamicFromData({
      jsonString: itemData[field.key],
      getState: field.getState,
      setState: field.setState,
      selectId: field.selectId,
      containerId: field.containerId,
    });
  });

  const maxLength = 1000;
  const notesLength = (itemData["Notes"] || "").length;
  const notesCountEl = document.getElementById("notescount");
  if (notesCountEl) {
    notesCountEl.textContent = `${notesLength}/${maxLength}`;
  }
};
// ----------------------------------------------|| Other Functions ||---------------------------------------
const doorPageLoaded = async () => {
  if (!HEADERID) {
    window.location.href = "/order";
    return;
  }

  if (!ORDERTYPE) {
    window.location.href = "/order";
    return;
  }

  if (!ITEMACTION || !DESIGNID) {
    window.location.href = `/order/detail?param=${HEADERID}&ordertype=${ORDERTYPE}`;
    return;
  }

  if (DESIGNID.toUpperCase() !== DESIGNIDORI) {
    window.location.href = `/order/detail?param=${HEADERID}&ordertype=${ORDERTYPE}`;
    return;
  }

  await bindDesigns(DESIGNID);
  await bindHeaders(HEADERID);
  bindFormAction(ITEMACTION, ITEMID);

  if (ITEMACTION === "AddItem") {
    await bindBlinds(DESIGNID);
    handlerElementVisibility();
    loaderFadeOut();
  } else if (["EditItem", "ViewItem", "CopyItem"].includes(ITEMACTION)) {
    await bindItemOrders(ITEMID);
    loaderFadeOut();
  }
};

const getItemData = async (query) => {
  try {
    const response = await fetch(`${URIMETHOD}/GetItemData`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query }), // ✅ FIX
    });

    const json = await response.json();
    return json.d;
  } catch (err) {
    console.error(err);
    isError(err);
  }
};

const generateOption = (elementId, list = []) => {
  const sel = document.getElementById(elementId);
  if (!sel) return;
  sel.innerHTML = ""; // reset

  let validateLength = 1;
  switch (elementId) {
    case "trackless":
    case "frametype":
    case "handleheight":
      validateLength = 0;
      break;
  }

  // Short A-Z
  list.sort();

  // default option kalau lebih dari 1 data
  if (list.length > validateLength) {
    const defaultOption = new Option("", "");
    sel.add(defaultOption);
  }

  list.forEach((item) => {
    const option = new Option(item.toUpperCase(), item);
    option.setAttribute("data-name", item);
    sel.add(option);
  });
};

const applyToSelect = ({
  selector,
  list,
  getState,
  setState,
  render,
  instanceRef,
}) => {
  // Deduplicate master list berdasarkan name agar dropdown bersih
  const uniqueMap = new Map();
  list.forEach((ls) => {
    const cleanName = ls.name.trim();
    if (!uniqueMap.has(cleanName)) {
      uniqueMap.set(cleanName, {
        name: cleanName,
        unit: ls.unit,
      });
    }
  });

  const masterOptions = Array.from(uniqueMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  if (!instanceRef.current) {
    const ts = new TomSelect(selector, {
      maxItems: null,
      create: false,
      closeAfterSelect: false,
      shouldLoad: () => false,
    });

    instanceRef.current = ts;

    // Saat user memilih opsi dari dropdown
    let isTransforming = false;

    ts.on("item_add", (value) => {
      if (isTransforming) return;

      const currentState = getState();
      if (currentState.some((item) => item.uid === value)) return;

      const opt = ts.options[value];
      if (!opt) return;

      const actualName = opt.realName || opt.name || opt.text;
      const actualUnit = opt.unit || "Qty";
      const uid = nextUid();

      isTransforming = true;
      try {
        // Hapus item mentah dari daftar terpilih, TAPI JANGAN panggil ts.removeOption(value)
        // agar opsi master tetap tersedia untuk dipilih berkali-kali
        ts.removeItem(value, true);

        // Tambah option baru khusus untuk chip/item terpilih dengan key unik (uid)
        ts.addOption({
          value: uid,
          text: actualName.toUpperCase(),
          realName: actualName,
          unit: actualUnit,
          isInstance: true,
        });

        ts.addItem(uid, true);
        ts.setTextboxValue("");
      } finally {
        isTransforming = false;
      }

      const updatedState = [
        ...currentState,
        {
          uid,
          name: actualName,
          unit: actualUnit,
          value: "",
        },
      ];

      setState(updatedState);
      render(updatedState);

      // Refresh dropdown setelah flag selesai agar opsi master tetap bisa dipilih lagi
      ts.refreshOptions(false);
    });

    // Saat user menghapus salah satu chip/item di TomSelect
    ts.on("item_remove", (uid) => {
      if (isTransforming) return;

      const opt = ts.options[uid];
      if (opt && opt.isInstance) {
        ts.removeOption(uid);
      }

      const currentState = getState();
      const updatedState = currentState.filter((item) => item.uid !== uid);

      setState(updatedState);
      render(updatedState);
    });
  }

  const ts = instanceRef.current;

  // Reset options & selected items saat list master berubah
  ts.clear(true);
  ts.clearOptions();

  masterOptions.forEach((item) => {
    ts.addOption({
      value: item.name,
      text: item.name.toUpperCase(),
      realName: item.name,
      unit: item.unit,
      isSelectedInstance: false,
    });
  });

  ts.refreshOptions(false);

  setState([]);
  render([]);
};

const renderDynamic = ({ containerId, state, getState, setState }) => {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  state.forEach((item, index) => {
    const rule = getExtraFieldRule(item.name);
    const extraFields = rule?.fields || [];
    const mainAddonText = rule?.valueAddonLabel || item.unit;

    const extraFieldsHtml = extraFields
      .map((f) => {
        const fieldVal = item[f.key] ?? "";

        if (f.type === "select") {
          const optsHtml = (f.options || [])
            .map(
              (opt) =>
                `<option value="${opt.value}" ${String(fieldVal) === String(opt.value) ? "selected" : ""}>${opt.label}</option>`,
            )
            .join("");

          return `
            <div class="input-group mt-1">
              <select class="form-select dynamic-extra-field"
                      data-index="${index}"
                      data-uid="${item.uid}"
                      data-field="${f.key}">
                ${optsHtml}
              </select>
              <span class="input-group-text" data-unit="${item.unit}">${f.label}</span>
            </div>
          `;
        }

        return `
          <div class="input-group mt-1">
            <input type="${f.type || "text"}"
                   class="form-control dynamic-extra-field"
                   data-index="${index}"
                   data-uid="${item.uid}"
                   data-field="${f.key}"
                   value="${fieldVal}"
                   placeholder="Enter ${f.label}" />
            <span class="input-group-text" data-unit="${item.unit}">${f.label}</span>
          </div>
        `;
      })
      .join("");

    const row = document.createElement("div");
    row.className = "row mb-2 dynamic-row";
    row.dataset.uid = item.uid;

    row.innerHTML = `
      <div class="col-6">
        <input type="text"
               class="form-control"
               value="${item.name}"
               readonly />
      </div>

      <div class="col-6">
        <div class="input-group">
          <input type="number"
                 class="form-control dynamic-value"
                 data-index="${index}"
                 data-uid="${item.uid}"
                 value="${item.value ?? ""}"
                 placeholder="Enter ${mainAddonText}" />
          <span class="input-group-text" data-unit="${item.unit}">${mainAddonText}</span>
        </div>
        ${extraFieldsHtml}
      </div>
    `;

    const valInput = row.querySelector(".dynamic-value");
    valInput.addEventListener("input", (e) => {
      const uid = e.target.dataset.uid;
      const val = e.target.value;

      const current = typeof getState === "function" ? getState() : state;
      const updated = current.map((x) =>
        x.uid === uid ? { ...x, value: val } : x,
      );
      setState(updated);
    });

    row.querySelectorAll(".dynamic-extra-field").forEach((el) => {
      const eventName = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, (e) => {
        const uid = e.target.dataset.uid;
        const fieldKey = e.target.dataset.field;
        const fieldVal = e.target.value;

        const current = typeof getState === "function" ? getState() : state;
        const updated = current.map((x) =>
          x.uid === uid ? { ...x, [fieldKey]: fieldVal } : x,
        );
        setState(updated);
      });
    });

    container.appendChild(row);
  });
};

const EXTRA_FIELD_RULES = [
  {
    match: (name) => (name || "").toLowerCase().includes("doggie door"),
    fields: [
      {
        key: "position",
        label: "Position",
        type: "select",
        required: true,
        options: [
          { value: "", label: "-- Select Position --" },
          { value: "Handle Side", label: "Handle Side" },
          { value: "Hinged Side", label: "Hinged Side" },
          { value: "Middle of Door", label: "Middle of Door" },
        ],
      },
    ],
  },
  {
    match: (name) => (name || "").trim().toLowerCase() === "bead stop",
    valueAddonLabel: "Drop 1",
    fields: [
      {
        key: "drop2",
        label: "Drop 2",
        type: "number",
      },
      {
        key: "topWidth",
        label: "Top Width",
        type: "number",
      },
    ],
  },
  {
    match: (name) => (name || "").toLowerCase().includes("jamb adaptor"),
    valueAddonLabel: "Left",
    fields: [
      {
        key: "right",
        label: "Right",
        type: "number",
      },
      {
        key: "topWidth",
        label: "Top Width",
        type: "number",
      },
    ],
  },
];

const getExtraFieldRule = (itemName) => {
  return EXTRA_FIELD_RULES.find((rule) => rule.match(itemName)) || null;
};

const catchMessages = (msg) => {
  if (!["Administrator"].includes(ROLENAME))
    msg = "Please contact our IT team at support@onlineorder.au";
  isError(msg);
  console.error(msg);
};
