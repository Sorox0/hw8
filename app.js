import { tempData } from "./scripts/data.js"

const sessionForm = document.querySelector("#session-form")
const searchInput = document.querySelector("#search-input")
const filterState = document.querySelector("#filter-state")
const sessions = document.querySelector("#sessions")
const counterText = document.querySelector("#counter-text")


function formatTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    let result = ""

    if (hours > 0) {
        result += `${hours} ساعت `
    }

    if (hours > 0 && minutes > 0){
        result += " و "
    }

    if (minutes > 0) {
        result += `${minutes} دقیقه`
    }

    return result.trim()
}

function renderSessions(data){
    sessions.replaceChildren()
    if(data.length === 0){
        counterText.textContent = "جلسه‌ای اضافه نشده"
    }else{
        const totalMinutes = data.reduce((acc, curr) => {
            acc += curr.minutes
            return acc
        }, 0)

        counterText.textContent = `${data.length} جلسه - مجموع ${formatTime(totalMinutes)}`
        console.log(totalMinutes)
    }
    sessions.append(counterText)

    data.forEach(item => {
        const sessionCard = document.createElement("div")
        sessionCard.className = "session-card"
        sessionCard.dataset.sessionId = item.sessionId

        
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
        statusTag.textContent = item.status === "done"? "انجام شده":"برنامه‌ریزی شده"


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
        sessions.append(sessionCard)
    });
}

renderSessions(tempData)
//todo render cards UPDATE: amlost Done
//todo local storage
//todo add sessions
//todo edit sessions
//todo search and filter
//todo URL and searchparams