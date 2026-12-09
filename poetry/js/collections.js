
import { supabase } from "./database.js";

export async function loadCollection(
    visibility,
    containerId,
    editable = false
) {
    const container =
        document.getElementById(containerId);

    container.replaceChildren();
    container.textContent = "Gathering words...";

    const { data, error } = await supabase
        .from("poems")
        .select("id, title, content, author_note, written_on")
        .eq("visibility", visibility)
        .order("written_on", { ascending: false })
        .order("created_at", { ascending: false });

    container.replaceChildren();

    if (error) {
        container.textContent =
            "Unable to load collection: " + error.message;
        return;
    }

    if (data.length === 0) {
        const empty = document.createElement("p");

        empty.className = "empty-collection";
        empty.textContent = "No words reside here yet.";

        container.appendChild(empty);
        return;
    }

    for (const poem of data) {

        const details = document.createElement("details");
        details.className = "poem";

        const summary = document.createElement("summary");
        summary.textContent = poem.title;

        const date = document.createElement("p");
        date.className = "poem-date";
        date.textContent = new Date(
            poem.written_on + "T00:00:00"
        ).toLocaleDateString();

        const content = document.createElement("div");
        content.className = "poem-content";
        content.textContent = poem.content;

        details.append(summary, date, content);

        if (poem.author_note) {
            const note = document.createElement("p");

            note.className = "author-note";
            note.textContent = poem.author_note;

            details.appendChild(note);
        }

        if (editable) {
            const edit = document.createElement("a");

            edit.className = "poetry-button";
            edit.href =
                "write.html?id=" + encodeURIComponent(poem.id);

            edit.textContent = "Edit Poem";

            details.appendChild(edit);
        }

        container.appendChild(details);
    }
}
