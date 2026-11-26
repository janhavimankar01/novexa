import { supabase } from "./supabase.js";

const uploadForm = document.getElementById("uploadForm");
const uploadMessage = document.getElementById("uploadMessage");

uploadForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const { data: { user }, error: userError } =
        await supabase.auth.getUser();

    if (userError || !user) {
        uploadMessage.textContent =
            "Please login before uploading a podcast.";
        return;
    }

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const category = document.getElementById("category").value;
    const file = document.getElementById("mediaFile").files[0];

    if (!title || !description || !category || !file) {
        uploadMessage.textContent =
            "Please fill all fields and select a video or audio file.";
        return;
    }

    const mediaType = file.type.startsWith("video/")
        ? "video"
        : "audio";

    const { data: uploadStatus, error: statusError } =
        await supabase.rpc("get_upload_status");

    if (statusError || !uploadStatus) {
        uploadMessage.textContent =
            "Unable to check upload permission: " +
            (statusError?.message || "No upload status found.");
        return;
    }

    const filePath = user.id + "/" + Date.now() + "_" + file.name;

    uploadMessage.textContent = "Uploading your podcast...";

    const { error: storageError } = await supabase.storage
        .from("podcast-media")
        .upload(filePath, file);

    if (storageError) {
        uploadMessage.textContent = storageError.message;
        return;
    }

    const { error: databaseError } = await supabase
        .from("episodes")
        .insert({
            user_id: user.id,
            title: title,
            description: description,
            category: category,
            media_type: mediaType,
            storage_path: filePath,
            status: uploadStatus
        });

    if (databaseError) {
        uploadMessage.textContent =
            "File uploaded, but saving details failed: " +
            databaseError.message;
        return;
    }

    uploadMessage.textContent = uploadStatus === "approved"
        ? "Podcast uploaded and published successfully!"
        : "Podcast uploaded successfully! Waiting for admin approval.";

    uploadForm.reset();
});