import { tempData } from "./scripts/data.js"

// ============================================
// Variables
// ============================================
const sessionForm = document.querySelector("#session-form")
const searchInput = document.querySelector("#search-input")
const filterState = document.querySelector("#filter-state")
const sessions = document.querySelector("#sessions")
const counterText = document.querySelector("#counter-text")

// ============================================
// Local Storage
// ============================================

function getLocalStorage() {
    const savedData = localStorage.getItem("sessionData")
    let Data = savedData ? JSON.parse(savedData) : []
    if(!isValidSession(Data)){
        throw new Error("Invalid Local Storage Session Data")
    }
    return Data
}

function updateLocalStorage() {
    localStorage.setItem("sessionData", JSON.stringify(sessionData))
}

// ============================================
// Component Functions
// ============================================
// Local Storage Validation
function isValidSession(sessions) {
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

// ID Generator
function updateIdCounter(data) {
    const maxId = data.reduce((max, session) => {
        return Math.max(max, session.id)
    }, 0)

    return maxId ? maxId + 1 : 1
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

// ============================================
// Render
// ============================================
function renderSessions(data) {
    sessions.replaceChildren()
    if (data.length === 0) {
        counterText.textContent = "جلسه‌ای اضافه نشده"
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

    const id = updateIdCounter(sessionData)

    const newSession = { id, title, minutes, status }

    sessionData.push(newSession)
    updateLocalStorage()
    renderSessions(sessionData)

    sessionForm.reset()
})

// ============================================
// Runtime
// ============================================
let sessionData = getLocalStorage()
renderSessions(sessionData)

// ============================================
// Notes
// ============================================
//todo render cards UPDATE: Done for Now
//todo local storage UPDATE: Done for Now
//todo add sessions UPDATE: Done for Now
//todo edit sessions
//todo search and filter
//todo URL and searchparams