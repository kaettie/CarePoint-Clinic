$(document).ready(function () {
    const doctorSchedules = {
        "Dr. Sam Galvan (Pediatrics)": [
            { time: "08:00 AM", booked: false },
            { time: "09:00 AM", booked: true },
            { time: "10:00 AM", booked: false },
            { time: "11:00 AM", booked: false },
            { time: "01:00 PM", booked: false },
            { time: "02:00 PM", booked: false }
        ],
        "Dr. Kaettie Awit (Internal Medicine)": [
            { time: "01:00 PM", booked: false },
            { time: "02:00 PM", booked: true },
            { time: "03:00 PM", booked: false },
            { time: "04:00 PM", booked: false }
        ]
    };

    let currentBooking = {
        doctor: "Dr. Sam Galvan (Pediatrics)",
        time: "09:00 AM"
    };

    const today = new Date().toISOString().split('T')[0];
    $('#appointmentDate').attr('min', today);

    function loadTimeSlots(doctorName) {
        const $timeSelect = $('#timeSlot');
        $timeSelect.empty();

        if (!doctorName || !doctorSchedules[doctorName]) {
            $timeSelect.append('<option value="">-- Select Specialist First --</option>');
            return;
        }

        $timeSelect.append('<option value="">-- Select Available Time --</option>');
        doctorSchedules[doctorName].forEach(slot => {
            if (slot.booked) {
                $timeSelect.append(`<option value="${slot.time}" disabled>${slot.time} (Booked)</option>`);
            } else {
                $timeSelect.append(`<option value="${slot.time}">${slot.time}</option>`);
            }
        });
    }

    $('#doctorSelect').on('change', function () {
        loadTimeSlots($(this).val());
    });

    $('.select-doc-btn').on('click', function () {
        const chosenDoc = $(this).data('doc');
        $('#doctorSelect').val(chosenDoc).trigger('change');
        $('html, body').animate({
            scrollTop: $('#booking').offset().top - 70
        }, 400);
    });

    $('#appointmentDate').on('change', function () {
        const pickedDate = new Date($(this).val() + 'T00:00:00');
        if (pickedDate.getDay() === 0) {
            $('#sundayWarning').removeClass('d-none');
            $(this).val('');
        } else {
            $('#sundayWarning').addClass('d-none');
        }
    });

    $('#bookingForm').on('submit', function (e) {
        e.preventDefault();
        const name = $('#patientName').val().trim();
        const doctor = $('#doctorSelect').val();
        const date = $('#appointmentDate').val();
        const time = $('#timeSlot').val();
        const $alert = $('#formAlert');

        if (!name || !doctor || !date || !time) {
            $alert.text('Please complete all fields (Name, Doctor, Valid Date, and Time Slot) before submitting.').removeClass('d-none');
            return;
        }

        $alert.addClass('d-none');

        const slotObj = doctorSchedules[doctor].find(s => s.time === time);
        if (slotObj) slotObj.booked = true;
        currentBooking = { doctor, time };

        loadTimeSlots(doctor);

        const refCode = 'CP-' + Math.floor(10000 + Math.random() * 90000);

        $('#dashName').text(name);
        $('#dashDoc').text(doctor);
        $('#dashDateTime').text(`${date} at ${time}`);
        $('#dashRef').text(refCode);
        $('#dashStatus').removeClass('bg-danger').addClass('bg-success').text('Confirmed');
        $('#cancelBtn').prop('disabled', false);
        $('#modalDocName').text(doctor);

        $('#receiptHeader').removeClass('text-danger').addClass('text-mint-dark').text('✔ Booking Confirmed!');
        $('#recName').text(name);
        $('#recDoc').text(doctor);
        $('#recDateTime').text(`${date} - ${time}`);
        $('#recRef').text(refCode);

        $('#patientName').val('');
        $('#appointmentDate').val('');

        $('html, body').animate({
            scrollTop: $('#receipt').offset().top - 70
        }, 400);
    });

    $('#confirmCancelBtn').on('click', function () {
        if (doctorSchedules[currentBooking.doctor]) {
            const slotObj = doctorSchedules[currentBooking.doctor].find(s => s.time === currentBooking.time);
            if (slotObj) slotObj.booked = false;
            if ($('#doctorSelect').val() === currentBooking.doctor) {
                loadTimeSlots(currentBooking.doctor);
            }
        }

        $('#dashStatus').removeClass('bg-success').addClass('bg-danger').text('Cancelled');
        $('#receiptHeader').removeClass('text-mint-dark').addClass('text-danger').text('✖ Booking Cancelled');
        $('#cancelBtn').prop('disabled', true);
    });
});
