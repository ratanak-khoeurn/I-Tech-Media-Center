(function () {
    var form = document.getElementById('enroll-form');
    if (!form) return;

    var mailEndpoint = 'itechmediabusiness@gmail.com';

    // The CRM keeps the application; the mail copy is a backup that costs nothing to lose.
    // Both values are public by nature — the CRM also checks the honeypot and throttles.
    var crmUrl = 'https://crm.itechmediakh.com/intake/enrollment';
    var crmToken = '2da79cfdf38cfaefedfaa2dae911e8a4f3cfeca2169cdbc2';

    var copy = {
        en: {
            subject: 'Enrollment application',
            sending: 'Sending your application...',
            success: 'Thank you! Your application has been received. Our team will contact you soon.',
            error: 'Sorry, we could not send your application. Please email us directly at'
        },
        km: {
            subject: 'ពាក្យសុំចុះឈ្មោះ',
            sending: 'កំពុងផ្ញើពាក្យសុំរបស់អ្នក...',
            success: 'សូមអរគុណ! ពាក្យសុំរបស់អ្នកត្រូវបានទទួលរួចហើយ។ ក្រុមការងាររបស់យើងនឹងទាក់ទងអ្នកឆាប់ៗនេះ។',
            error: 'សូមអភ័យទោស យើងមិនអាចផ្ញើពាក្យសុំរបស់អ្នកបានទេ។ សូមផ្ញើអ៊ីមែលមកយើងផ្ទាល់តាម'
        }
    };

    var button = form.querySelector('button[type="submit"]');
    var status = document.getElementById('enroll-form-status');
    var sending = false;

    function showStatus(kind, text, address) {
        status.className = 'enroll-form-status is-' + kind;
        status.textContent = '';

        var message = document.createElement('span');
        message.textContent = text;
        status.appendChild(message);

        if (address) {
            var link = document.createElement('a');
            link.href = 'mailto:' + address;
            link.textContent = ' ' + address;
            status.appendChild(link);
        }
    }

    function postJson(url, body, headers) {
        var controller = new AbortController();
        var timer = setTimeout(function () {
            controller.abort();
        }, 20000);

        return fetch(url, {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}),
            body: JSON.stringify(body),
            signal: controller.signal
        })
            .then(function (response) {
                clearTimeout(timer);
                return response.json().catch(function () {
                    return {};
                }).then(function (data) {
                    return { ok: response.ok, status: response.status, data: data };
                });
            })
            .catch(function (error) {
                clearTimeout(timer);
                console.warn('[enroll] ' + url + ' failed:', error);
                return { ok: false, status: 0, data: {} };
            });
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (sending) return;

        var lang = document.documentElement.lang === 'km' ? 'km' : 'en';
        var labels = copy[lang];
        var value = function (id) {
            var el = document.getElementById(id);
            return el ? el.value.trim() : '';
        };
        var name = value('name');
        var email = value('email');
        var phone = value('phone');
        var startdate = value('startdate');
        var course = value('course');
        var message = value('message');
        var honey = form.querySelector('input[name="_honey"]');
        var honeypot = honey ? honey.value : '';

        var payload = {
            name: name,
            email: email,
            phone: phone,
            startdate: startdate,
            course: course,
            message: message,
            _honey: honeypot
        };

        sending = true;
        var idleLabel = button.textContent;
        button.disabled = true;
        button.textContent = labels.sending;
        showStatus('sending', labels.sending);

        var crmRequest = postJson(crmUrl, payload, { 'X-Intake-Token': crmToken })
            .then(function (result) {
                if (result.ok) {
                    return true;
                }
                // A 401/503 here means the CRM key is out of sync, not that the visitor
                // did anything wrong, so only the mail result decides what they are told.
                console.warn('[enroll] CRM rejected the application with HTTP ' + result.status, result);
                return false;
            });

        var mailRequest = postJson('https://formsubmit.co/ajax/' + mailEndpoint, Object.assign({}, payload, {
            _subject: '[Enrollment] ' + (course || labels.subject),
            _replyto: email,
            _template: 'table',
            _captcha: 'false'
        }), { 'Accept': 'application/json' })
            .then(function (result) {
                var sent = result.ok && (result.data.success === true || result.data.success === 'true');
                if (!sent && /activat/i.test(result.data.message || '')) {
                    console.warn('[enroll] FormSubmit endpoint is not activated yet. Open the recipient inbox and click the "Activate Form" link from FormSubmit, then submit again.', mailEndpoint);
                } else if (!sent) {
                    console.warn('[enroll] FormSubmit rejected the submission:', result.data);
                }
                return sent;
            });

        Promise.all([crmRequest, mailRequest])
            .then(function (results) {
                var stored = results[0] || results[1];
                if (stored) {
                    showStatus('success', labels.success);
                    form.reset();
                } else {
                    showStatus('error', labels.error, mailEndpoint);
                }
            })
            .then(function () {
                sending = false;
                button.disabled = false;
                button.textContent = idleLabel;
            });
    });
})();
