import { supabase } from "./supabase.js";

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const episodeGrid = document.querySelector(".episode-grid");
const noResults = document.getElementById("noResults");
const categoryCards = document.querySelectorAll(".category-card");

let selectedCategory = "all";
let allEpisodes = [];

const categoryMap = {
    "teacher talks": "teachers",
    "student stories": "students",
    "cultural events": "culture",
    "campus life": "campus",
    "tech world": "technology",
    "achievements": "achievements"
};

// Load approved podcasts from Supabase
async function loadEpisodes() {
    episodeGrid.innerHTML = "<p>Loading episodes...</p>";

    const { data, error } = await supabase
        .from("episodes")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        episodeGrid.textContent = error.message;
        return;
    }

    allEpisodes = data || [];
    displayEpisodes();
}

// Display episodes
async function displayEpisodes() {
    episodeGrid.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredEpisodes = allEpisodes.filter(episode => {
        const category = String(episode.category || "").toLowerCase();

        const categoryMatch =
            selectedCategory === "all" ||
            category === selectedCategory;

        const searchMatch =
            `${episode.title} ${episode.description || ""}`
            .toLowerCase()
            .includes(searchText);

        return categoryMatch && searchMatch;
    });

    noResults.hidden = filteredEpisodes.length !== 0;

    for (const episode of filteredEpisodes) {
        const card = document.createElement("article");
        card.className = "episode-card";

        const info = document.createElement("div");
        info.className = "episode-info";

        const category = document.createElement("span");
        category.textContent = episode.category;

        const heading = document.createElement("h3");
        heading.textContent = episode.title;

        const description = document.createElement("p");
        description.textContent = episode.description || "";

        info.append(category, heading, description);
        card.appendChild(info);

        if (episode.storage_path) {
            const { data: fileData, error: fileError } =
                await supabase.storage
                    .from("podcast-media")
                    .createSignedUrl(episode.storage_path, 3600);

            if (fileError || !fileData?.signedUrl) {
                const message = document.createElement("p");
                message.textContent = "Media could not be loaded.";
                card.appendChild(message);
            } else {
                const isVideo = episode.media_type === "video";

                const media = document.createElement(
                    isVideo ? "video" : "audio"
                );

                media.controls = true;
                media.preload = "metadata";
                media.src = fileData.signedUrl;
                media.style.width = "100%";
                media.style.maxHeight = "350px";

                if (isVideo) {
                    media.playsInline = true;
                }

                card.appendChild(media);
            }
        }

        episodeGrid.appendChild(card);
    }
}

// Search
searchInput.addEventListener("input", displayEpisodes);

// Filter buttons
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        selectedCategory = button.dataset.filter;

        displayEpisodes();
    });
});

// Homepage category cards
categoryCards.forEach(card => {
    card.style.cursor = "pointer";

    card.addEventListener("click", () => {
        const heading = card.querySelector("h3");
        const category = categoryMap[
            heading.textContent.trim().toLowerCase()
        ];

        if (!category) return;

        selectedCategory = category;

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === category
            );
        });

        searchInput.value = "";

        displayEpisodes();

        document.getElementById("episodes").scrollIntoView({
            behavior: "smooth"
        });
    });
});

loadEpisodes();