
import { supabase } from "./database.js";
import { requireAuth } from "./auth.js";

const form = document.getElementById("poem-form");
const title = document.getElementById("title");
const content = document.getElementById("content");
const note = document.getElementById("author-note");
const date = document.getElementById("written-on");
const visibility = document.getElementById("visibility");

const status =
    document.getElementById("status-message");

const saveButton =
    document.getElementById("save-button");

const deleteButton =
    document.getElementById("delete-button");

const params = new URLSearchParams(window.location.search);

let poemId = params.get("id");
let currentUser = null;


// ==========================================
// LOCAL DATE
// ==========================================

function today() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1)
        .padStart(2, "0");
    const day = String(now.getDate())
        .padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ==========================================
// EDITOR DISPLAY
// ==========================================

function updateWordCount() {
    const text = content.value.trim();

    const count = text
        ? text.split(/\s+/).length
        : 0;

    document.getElementById("word-count")
        .textContent = `${count} words`;
}

function updateSaveButton() {
    const labels = {
        public: "Publish Poem",
        private: "Save Private Poem",
        draft: "Save Draft"
    };

    saveButton.textContent = labels[visibility.value];
}

content.addEventListener("input", updateWordCount);

visibility.addEventListener("change", updateSaveButton);


// ==========================================
// INITIALIZE EDITOR
// ==========================================

async function initialize() {
    currentUser = await requireAuth();

    if (!currentUser) return;

    date.value = today();

    if (poemId) {

        const { data, error } = await supabase
            .from("poems")
            .select("*")
            .eq("id", poemId)
            .eq("author_id", currentUser.id)
            .single();

        if (error) throw error;

        title.value = data.title;
        content.value = data.content;
        note.value = data.author_note || "";
        date.value = data.written_on;
        visibility.value = data.visibility;

        deleteButton.hidden = false;

        document.querySelector("header h1")
            .textContent = "Revisiting Words";
    }

    updateWordCount();
    updateSaveButton();

    form.hidden = false;
}


// ==========================================
// SAVE POEM
// ==========================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentUser) return;

    if (visibility.value === "public") {
        const confirmed = confirm(
            "This poem will be publicly readable. " +
            "Are you sure you want to publish it?"
        );

        if (!confirmed) return;
    }

    const poem = {
        title: title.value.trim(),
        content: content.value,
        author_note: note.value,
        written_on: date.value,
        visibility: visibility.value
    };

    saveButton.disabled = true;
    deleteButton.disabled = true;

    status.textContent = "Saving your words...";

    try {
        let result;

        if (poemId) {

            result = await supabase
                .from("poems")
                .update(poem)
                .eq("id", poemId)
                .eq("author_id", currentUser.id)
                .select("id")
                .single();

        } else {

            result = await supabase
                .from("poems")
                .insert({
                    ...poem,
                    author_id: currentUser.id
                })
                .select("id")
                .single();
        }

        if (result.error) throw result.error;

        poemId = result.data.id;

        history.replaceState(
            null,
            "",
            "write.html?id=" + encodeURIComponent(poemId)
        );

        deleteButton.hidden = false;

        status.textContent = "Your words have been saved.";

    } catch (error) {
        status.textContent =
            "Unable to save: " + error.message;
    } finally {
        saveButton.disabled = false;
        deleteButton.disabled = false;
    }
});


// ==========================================
// DELETE POEM
// ==========================================

deleteButton.addEventListener("click", async () => {

    if (!poemId || !currentUser) return;

    const confirmed = confirm(
        "Permanently delete this poem? " +
        "This cannot be undone."
    );

    if (!confirmed) return;

    deleteButton.disabled = true;
    saveButton.disabled = true;

    try {

        const { error } = await supabase
            .from("poems")
            .delete()
            .eq("id", poemId)
            .eq("author_id", currentUser.id)
            .select("id")
            .single();

        if (error) throw error;

        window.location.replace("private.html");

    } catch (error) {
        status.textContent = error.message;

        deleteButton.disabled = false;
        saveButton.disabled = false;
    }
});

initialize().catch(error => {
    status.textContent = error.message;
});
