import { tempData } from "./scripts/data.js"

// ============================================
// Variables
// ============================================
// Page URL
const url = new URL(window.location.href);
let search = url.searchParams.get("q") || "" //don't want it in the open
let state = url.searchParams.get("state") || "all" //don't want it in the open
// Manage Sessions Form
const sessionForm = document.querySelector("#session-form")
const sessionFormTitle = document.querySelector("#session-title")
const sessionFormMinutes = document.querySelector("#session-minutes")
const sessionFormState = document.querySelector("#session-state")
const manageSessionsBtn = document.querySelector("#manage-sessions-button")
let manageSessionsAction = manageSessionsBtn.dataset.action
const formCancelBtn = document.querySelector("#form-cancel-button")

// Sessions List
const sessions = document.querySelector("#sessions")
const counterText = document.querySelector("#counter-text")

// Search / Filter Form
const filter = document.querySelector("#filter")
const searchInput = document.querySelector("#search-input")
const filterState = document.querySelector("#filter-state") // all / planned / done
// ============================================
// Local Storage
// ============================================

function getLocalStorage() {
    const savedData = localStorage.getItem("study:v1")
    let Data = savedData ? JSON.parse(savedData) : []
    if (!isValidSession(Data)) {
        throw new Error("Invalid Local Storage Session Data")
    }
    return Data
}

function updateLocalStorage() {
    localStorage.setItem("study:v1", JSON.stringify(sessionData))
}

// ============================================
// Component Functions
// ============================================
// Local Storage Validation
function isValidSession(sessions) {
    if (!Array.isArray(sessions)) return false
    return sessions?.every(session => {
        return (
            session !== null &&
            typeof session === "object" &&
            !Array.isArray(session) &&
            Number.isInteger(session.id) &&
            session.id > 0 &&
            typeof session.title === "string" &&
            session.title === session.title.trim() &&
            session.title.length >= 1 &&
            session.title.length <= 50 &&
            Number.isInteger(session.minutes) &&
            session.minutes >= 10 &&
            session.minutes <= 180 &&
            (session.status === "planned" || session.status === "done")
        )
    })
}

// CounterText
function formatTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    let result = ""

    if (hours > 0) {
        result += `${hours} ساعت `
    }

    if (hours > 0 && minutes > 0) {
        result += " و "
    }

    if (minutes > 0) {
        result += `${minutes} دقیقه`
    }

    return result.trim()
}

// ID Generator
function updateIdCounter(data) {
    const maxId = data.reduce((max, session) => {
        return Math.max(max, session.id)
    }, 0)

    return maxId ? maxId + 1 : 1
}

// Manage Sessions Switch
function changeManageSessionsBtn(state, targetId) {
    if (typeof state !== "string" || !(state === "add" || state === "edit")) {
        throw new Error("Invalid Manage Sessions State")
    }
    else {
        manageSessionsBtn.dataset.action = state
        manageSessionsAction = state

        if (manageSessionsAction === "edit") {
            manageSessionsBtn.value = "ویرایش"
            manageSessionsBtn.dataset.targetId = String(targetId)
            formCancelBtn.dataset.display = "visible"
        } else {
            manageSessionsBtn.value = "افزودن"
            manageSessionsBtn.dataset.targetId = ""
            formCancelBtn.dataset.display = "hidden"

        }
    }
}
// Filter
function getFilteredSessions() {
    loadFiltersFromURL()
    return sessionData.filter(session => {
        const matchesSearch = session.title
            .toLowerCase()
            .includes(search.toLowerCase())

        const matchesStatus =
            state === "all" || session.status === state

        return matchesSearch && matchesStatus
    })

}

function loadFiltersFromURL() {
    search = url.searchParams.get("q") || ""
    state = url.searchParams.get("state") || "all"

    searchInput.value = search
    filterState.value = state
}

function updatePage(){
    loadFiltersFromURL()
    renderSessions(getFilteredSessions())
}

// ============================================
// Render
// ============================================
function renderSessions(data) {
    sessions.replaceChildren()
    if (data.length === 0) {
        if (sessionData.length === 0) {
            counterText.textContent = "جلسه‌ای اضافه نشده"
        }
        else {
            counterText.textContent = "جلسه‌ای با این مشخصات یافت نشد"
        }
    } else {
        const totalMinutes = data.reduce((acc, curr) => {
            acc += curr.minutes
            return acc
        }, 0)

        counterText.textContent = `${data.length} جلسه - مجموع ${formatTime(totalMinutes)}`
        console.log(totalMinutes)
    }
    sessions.append(counterText)
    const sessionList = document.createElement("div")
    sessionList.className = "session-list"

    data.forEach(item => {
        const sessionCard = document.createElement("div")
        sessionCard.className = "session-card"
        sessionCard.dataset.sessionId = item.id


        const sessionInfo = document.createElement("div")
        sessionInfo.className = "session-info"

        const sessionTitle = document.createElement("span")
        sessionTitle.className = "session-title"
        sessionTitle.textContent = item.title

        const sessionMeta = document.createElement("div")
        sessionMeta.className = "session-meta"

        const sessionMinutes = document.createElement("span")
        sessionMinutes.className = "session-minutes"
        sessionMinutes.textContent = `${item.minutes} دقیقه`

        const statusTag = document.createElement("span")
        statusTag.className = "status-tag"
        statusTag.dataset.status = item.status
        statusTag.textContent = item.status === "done" ? "انجام شده" : "برنامه‌ریزی شده"


        const sessionActions = document.createElement("div")
        sessionActions.className = "session-actions"

        const editButton = document.createElement("button")
        editButton.className = "edit-button"
        editButton.textContent = "ویرایش"

        const deleteButton = document.createElement("button")
        deleteButton.className = "delete-button"
        deleteButton.textContent = "حذف"


        sessionActions.append(editButton, deleteButton)
        sessionMeta.append(sessionMinutes, statusTag)
        sessionInfo.append(sessionTitle, sessionMeta)
        sessionCard.append(sessionInfo, sessionActions)
        sessionList.append(sessionCard)
    });
    sessions.append(sessionList)
}

// ============================================
// Event Listeners
// ============================================
// Manage Sessions (Add/Edit Sessions)
sessionForm.addEventListener("submit", event => {
    event.preventDefault()
    const newSessionData = new FormData(sessionForm)

    const rawTitle = newSessionData.get("session-title")
    if (typeof rawTitle !== "string") return;
    const title = rawTitle.trim()
    if (!title || title.length > 50) return;

    const rawMinutes = newSessionData.get("session-minutes")
    if (!rawMinutes.trim()) return;
    const minutes = Number(rawMinutes)
    if (!Number.isInteger(minutes) || minutes < 10 || minutes > 180) return;

    const status = newSessionData.get("session-state")
    if (status !== "planned" && status !== "done") return;

    if (manageSessionsAction === "add") {

        const id = updateIdCounter(sessionData)

        const newSession = { id, title, minutes, status }

        sessionData.push(newSession)
        updateLocalStorage()
        updatePage()
    } else if (manageSessionsAction === "edit") {
        sessionData = sessionData.map(session => {
            if (session.id === Number(manageSessionsBtn.dataset.targetId)) {
                console.log(session)
                const id = Number(manageSessionsBtn.dataset.targetId)
                const editedSession = { id, title, minutes, status }
                console.log(editedSession)
                return editedSession
            } else {
                return session
            }
        })
        updateLocalStorage()
        updatePage()
        changeManageSessionsBtn("add")
    } else {
        return
    }


    sessionForm.reset()
})

// Canceling Manage Sessions (works just as fine without this, lol)
formCancelBtn.addEventListener("click", event => {
    changeManageSessionsBtn("add")
    sessionForm.reset()
})

// Session List Buttons (Edit/ Delete Sessions)
sessions.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    // console.log(event.target)
    const btn = event.target.closest("button")
    if (!btn || !sessions.contains(btn)) return;

    const card = btn.closest(".session-card")
    if (!card || !sessions.contains(card)) return;

    const cardId = Number(card.dataset.sessionId)

    if (btn.classList.contains("edit-button")) {
        console.log(`Editing Session ${cardId}`)
        const targetSession = sessionData.find(item => {
            return item.id === cardId
        })

        if (!targetSession) return;

        sessionFormTitle.value = targetSession.title
        sessionFormMinutes.value = targetSession.minutes
        sessionFormState.value = targetSession.status

        changeManageSessionsBtn("edit", cardId)

    }

    if (btn.classList.contains("delete-button")) {
        if (manageSessionsAction === "edit" && Number(manageSessionsBtn.dataset.targetId) === cardId) {
            changeManageSessionsBtn("add")
            sessionForm.reset()
        }
        console.log(`Deleting Session ${cardId}`)
        sessionData = sessionData.filter(item => {
            return item.id !== cardId
        })
        updateLocalStorage()
        updatePage()
    }

    // console.log(btn, card, cardId)
})

// Search / Filter Form
filter.addEventListener("input", event => {
    event.preventDefault()

    if (searchInput.value.trim()) {
        url.searchParams.set("q", searchInput.value.trim())
    } else {
        url.searchParams.delete("q")
    }

    if (filterState.value !== "all") {
        url.searchParams.set("state", filterState.value)
    } else {
        url.searchParams.delete("state")
    }

    history.replaceState(null, "", url)
    updatePage()

})

// ============================================
// Runtime
// ============================================
let sessionData = getLocalStorage()

updatePage()

// ============================================
// Notes
// ============================================
//todo render cards UPDATE: Done for Now
//todo local storage UPDATE: Done for Now
//todo add sessions UPDATE: Done for Now
//todo edit sessions UPDATE: Done for Now
//todo search and filter UPDATE: Done for Now
//todo URL and searchparams UPDATE: Done for Now