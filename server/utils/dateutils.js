const ist = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
});

const getISTDate = (time = Date.now()) => ist.format(new Date(time));
module.exports = { getISTDate };
