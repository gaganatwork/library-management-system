


const calculateFine = (dueDate,returnDate = new Date())=>{
    const gracePeriodDays = parseInt(process.env.GRACE_PERIOD_DAYS) || 7;
    const finePerDay = parseFloat(process.env.FINE_PER_DAY) || 1;


    const due = new Date(dueDate);
    const returned = new Date(returnDate);

    const timeDiff = returned-due;

    const dayDiff = Math.ceil(timeDiff / (1000 *60 * 60 * 24));

    if(dayDiff <=0){
        return 0;
    }

    if(dayDiff <= gracePeriodDays){
        return 0;
    }

    const overdueDays = dayDiff - gracePeriodDays;
    const fine  = overdueDays * finePerDay;

    return Math.max(0, fine);
};


const isOverdue = (dueDate, currentDate = new Date())=>{
    const due = new Date(dueDate);
    const current = new Date(currentDate);
    return current > due;
};


const getDaysOverdue = (dueDate, currentDate = new  Date())=>{
    const gracePeriodDays = parseInt(process.env.GRACE_PERIOD_DAYS) ||  7;
    const due = new Date(dueDate);
    const current = new Date(currentDate);

    const timeDiff = current - due;
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    if(daysDiff <= gracePeriodDays){
        return 0;
    }
    return daysDiff - gracePeriodDays;
};

module.exports={
    calculateFine,
    isOverdue,
    getDaysOverdue,
};