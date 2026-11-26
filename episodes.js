import { supabase } from "./supabase.js";

const episodesList = document.getElementById("episodesList");

async function loadEpisodes() {
    const { data, error } = await supabase
        .from("episodes")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        episodesList.textContent = error.message;
        return;
    }

    if (!data || data.length === 0) {
        episodesList.innerHTML = "<p>No approved podcasts yet.</p>";
        return;
    }

    episodesList.innerHTML = "";

    for (const episode of data) {
        const card = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = episode.title;

        const description = document.createElement("p");
        description.textContent = episode.description || "";

        card.append(heading, description);

        if (episode.storage_path) {
            const { data: fileData, error: fileError } =
                await supabase.storage
                    .from("podcast-media")
                    .createSignedUrl(episode.storage_path, 3600);

            if (fileError || !fileData?.signedUrl) {
                const errorText = document.createElement("p");
                errorText.textContent =
                    "Unable to load media: " +
                    (fileError?.message || "No video link found.");
                card.appendChild(errorText);
            } else {
                const isVideo = episode.media_type === "video";
                console.log("Podcast:", episode.title);
console.log("Media type:", episode.media_type);

                const media = document.createElement(
                    isVideo ? "video" : "audio"
                );

                media.controls = true;
                media.preload = "metadata";
                media.addEventListener("loadedmetadata", () => {
    console.log(
        episode.title,
        "Dimensions:",
        media.videoWidth,
        media.videoHeight
    );
});

media.addEventListener("error", () => {
    console.log("Video loading error:", episode.title, media.error);
});
                media.src = fileData.signedUrl;
                media.addEventListener("loadedmetadata", () => {
    media.addEventListener("loadedmetadata", () => {
    console.log(
        episode.title,
        "Dimensions:",
        media.videoWidth,
        media.videoHeight
    );
});
});
                media.style.width = "100%";
                media.style.maxHeight = "450px";

                if (isVideo) {
                    media.playsInline = true;
                }

                media.onerror = () => {
                    const errorText = document.createElement("p");
                    errorText.textContent =
                        "Media could not play. Please check the video format.";
                    card.appendChild(errorText);
                };
console.log("Player element:", media.tagName);
                card.appendChild(media);
            }
        }

        episodesList.appendChild(card);
    }
}

loadEpisodes();