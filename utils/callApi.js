const API_URL = process.env.NEXT_PUBLIC_API_URL

export default async function formSubmit(formData) {
    const res = await fetch(`${API_URL}/formSubmit`, {
        method: 'POST',
        // ✅ NO Content-Type header — browser sets it automatically for FormData
        body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
}