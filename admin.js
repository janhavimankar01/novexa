import { supabase } from "./supabase.js";

const message = document.getElementById("adminMessage");
const list = document.getElementById("pendingEpisodes");

async function loadPendingEpisodes() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        message.textContent = "Please login first.";
        return;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError || profile.role !== "admin") {
        message.textContent = "Admin access only.";
        return;
    }

    message.textContent = "Pending Podcasts";

    const { data, error } = await supabase
        .from("episodes")
        .select("*")
        .eq("status", "pending");

    if (error) {
        message.textContent = error.message;
        return;
    }

    if (!data.length) {
        list.textContent = "No pending podcasts.";
        return;
    }

    data.forEach(episode => {
        const card = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = episode.title;

        const description = document.createElement("p");
        description.textContent = episode.description || "";

        const approve = document.createElement("button");
        approve.textContent = "Approve";

        approve.onclick = async () => {
            const { error } = await supabase
                .from("episodes")
                .update({ status: "approved" })
                .eq("id", episode.id);

            if (error) {
                message.textContent = error.message;
            } else {
                card.remove();
                message.textContent = "Podcast approved!";
            }
        };

        const reject = document.createElement("button");
        reject.textContent = "Reject";

        reject.onclick = async () => {
            const { error } = await supabase
                .from("episodes")
                .update({ status: "rejected" })
                .eq("id", episode.id);

            if (error) {
                message.textContent = error.message;
            } else {
                card.remove();
                message.textContent = "Podcast rejected!";
            }
        };

        card.append(heading, description, approve, reject);
        list.appendChild(card);
    });
}

loadPendingEpisodes();