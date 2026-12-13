// 1. Total parking slots
const totalParkingSlots = 10;


// 2. Load saved parking slots
function loadParkingSlots() {

    try {
        const savedData = localStorage.getItem("parkingSlots");

        if (savedData) {
            const slots = JSON.parse(savedData);

            if (Array.isArray(slots) && slots.length === totalParkingSlots) {
                return slots.map((slot, index) => ({
                    id: index + 1,
                    isOccupied: Boolean(slot.isOccupied),
                    vehicleNumber: slot.vehicleNumber || ""
                }));
            }
        }

    } catch (error) {
        console.error("Error loading parking slots:", error);
    }

    return Array.from(
        { length: totalParkingSlots },
        (_, index) => ({
            id: index + 1,
            isOccupied: false,
            vehicleNumber: ""
        })
    );
}

const parkingSlots = loadParkingSlots();


// 3. Load parking history
function loadParkingHistory() {

    try {
        const savedHistory = localStorage.getItem("parkingHistory");

        if (savedHistory) {
            const history = JSON.parse(savedHistory);

            if (Array.isArray(history)) {
                return history;
            }
        }

    } catch (error) {
        console.error("Error loading parking history:", error);
    }

    return [];
}

const parkingHistory = loadParkingHistory();


// 4. Get HTML elements
const parkingContainer = document.getElementById("parkingContainer");
const totalSlotsElement = document.getElementById("totalSlots");
const availableSlotsElement = document.getElementById("availableSlots");
const occupiedSlotsElement = document.getElementById("occupiedSlots");


// 5. Save information in Local Storage
function saveData() {

    localStorage.setItem(
        "parkingSlots",
        JSON.stringify(parkingSlots)
    );

    localStorage.setItem(
        "parkingHistory",
        JSON.stringify(parkingHistory)
    );
}


// 6. Display parking slots
function displayParkingSlots() {

    parkingContainer.innerHTML = "";

    parkingSlots.forEach(slot => {

        const slotElement = document.createElement("div");

        const status = slot.isOccupied ? "Occupied" : "Available";

        slotElement.className = `slot ${
            slot.isOccupied ? "occupied" : "available"
        }`;

        slotElement.textContent = slot.isOccupied
            ? `Slot ${slot.id}\nOccupied\n${slot.vehicleNumber}`
            : `Slot ${slot.id}\nAvailable`;

        slotElement.addEventListener("click", () => {
            toggleParkingSlot(slot.id);
        });

        parkingContainer.appendChild(slotElement);

    });

    updateDashboard();
    displayParkingHistory();
}


// 7. Book or release parking slots
function toggleParkingSlot(slotId) {

    const selectedSlot = parkingSlots.find(
        slot => slot.id === slotId
    );

    if (!selectedSlot) return;

    const message = document.getElementById("statusMessage");


    // BOOKING
    if (!selectedSlot.isOccupied) {

        const vehicleInput = document.getElementById("vehicleNumber");

        const vehicleNumber = vehicleInput.value
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "");

        // Check empty input
        if (!vehicleNumber) {

            message.textContent = "Please enter your vehicle number!";

            vehicleInput.focus();

            return;
        }


        // Validate vehicle number
        const vehiclePattern = /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{1,4}$/;

        if (!vehiclePattern.test(vehicleNumber)) {

            message.textContent = "Please enter a valid vehicle number!";

            vehicleInput.focus();

            return;
        }


        // Check duplicate vehicle
        const alreadyParked = parkingSlots.some(slot =>

            slot.isOccupied &&
            slot.vehicleNumber.replace(/[\s-]+/g, "") === vehicleNumber

        );

        if (alreadyParked) {

            message.textContent = "This vehicle is already parked!";

            vehicleInput.focus();

            return;
        }


        // Book the selected slot
        selectedSlot.isOccupied = true;
        selectedSlot.vehicleNumber = vehicleNumber;

        parkingHistory.push({
            action: "Booked",
            slotId: slotId,
            vehicleNumber: vehicleNumber,
            time: new Date().toLocaleString()
        });

        message.textContent =
            `Slot ${slotId} booked successfully for ${vehicleNumber}!`;

        vehicleInput.value = "";

    }


    // RELEASING
    else {

        const releasedVehicle = selectedSlot.vehicleNumber;

        selectedSlot.isOccupied = false;
        selectedSlot.vehicleNumber = "";

        parkingHistory.push({
            action: "Released",
            slotId: slotId,
            vehicleNumber: releasedVehicle,
            time: new Date().toLocaleString()
        });

        message.textContent =
            `Slot ${slotId} released successfully!`;

    }


    // Save changes
    saveData();

    // Update dashboard and history
    displayParkingSlots();

}


// 8. Update dashboard
function updateDashboard() {

    const occupied = parkingSlots.filter(
        slot => slot.isOccupied
    ).length;

    const available = parkingSlots.length - occupied;

    totalSlotsElement.textContent = parkingSlots.length;

    availableSlotsElement.textContent = available;

    occupiedSlotsElement.textContent = occupied;

}


// 9. Display parking history
function displayParkingHistory() {

    const historyContainer = document.getElementById("historyContainer");

    historyContainer.innerHTML = "";

    if (parkingHistory.length === 0) {

        historyContainer.textContent =
            "No parking history available.";

        return;
    }

    parkingHistory.slice().reverse().forEach(entry => {

        const historyItem = document.createElement("div");

        historyItem.className =
            `history-item ${
                entry.action === "Booked"
                    ? "history-booked"
                    : "history-released"
            }`;

        historyItem.textContent =
            `${entry.action} | Slot ${entry.slotId} | Vehicle: ${entry.vehicleNumber} | ${entry.time}`;

        historyContainer.appendChild(historyItem);

    });

}


// 10. Initialize the application
displayParkingSlots();