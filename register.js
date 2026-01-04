(async () => {
    const courseIds = ["6001", "5998", "5999"];
    const retryLimit = 100;
    const url = "/dang-ky-hoc-phan/sinh-vien-apcs";

    async function register(id) {
        const fd = new FormData();
        fd.append("action", "addMonDangKy");
        fd.append("data", String(id));

        const res = await fetch(url, {
            method: "POST",
            body: fd,
            credentials: "include",
            headers: {
                Accept: "*/*",
                "X-Requested-With": "XMLHttpRequest",
                "X-OFFICIAL-REQUEST": "TRUE",
            },
        });

        const text = await res.text();
        let json = null;
        try {
            json = JSON.parse(text);
        } catch {}

        return { id, status: res.status, ok: res.ok, text, json };
    }

    function check(r) {
        if (!r.ok) return false;
        if (r.json && r.json.Status.toUpperCase() === "FAILED") return false;
        return true;
    }

    async function worker(id) {
        for (let attempt = 1; attempt <= retryLimit; attempt++) {
            try {
                const r = await register(id);
                const ok = check(r);

                console.log(
                    `${id} attempt ${attempt}/${retryLimit} -> ${
                        ok ? "OK" : "NOT OK"
                    } (${r.status})`,
                    r.json ?? r.text
                );

                if (ok) return { id, ok: true, attempts: attempt, last: r };
            } catch (e) {
                console.error(
                    `${id} attempt ${attempt}/${retryLimit} -> ERROR`,
                    e
                );
            }
        }
        return { id, ok: false, attempts: retryLimit };
    }

    const results = await Promise.allSettled(courseIds.map(worker));
    console.log("DONE:", results);
})();
