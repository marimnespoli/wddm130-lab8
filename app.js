const express = require('express');
const path = require('path');
const { check, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const session = require('express-session');

const Order = mongoose.model('Order', {
  name: String,
  email: String,
  phone: String,
  postcode: String,
  lunch: String,
  ticket: Number,
  campus: String,
  sub: Number,
  tax: Number,
  total: Number
});

const Admin = mongoose.model('Admin', {
  username: String,
  password: String,
  displayName: String
});

const app = express();

mongoose.connect("mongodb+srv://mariana:mariana123@cluster0.7rob4sj.mongodb.net/lab7db?appName=Cluster0");

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(session({
  secret: 'lab8secret',
  resave: false,
  saveUninitialized: false
}));

app.use((req, res, next) => {
  res.locals.loggedIn = req.session.loggedIn || false;
  res.locals.user = req.session.user || '';
  next();
});

app.get('/', (req, res) => {
  res.render('form.ejs');
});

app.post('/processForm', [
  check('name', 'Name is Empty').notEmpty(),
  check('email', 'Not a valid Email').isEmail(),
  check('tickets', 'Ticket Not Selected').notEmpty().custom(value => {
    if (isNaN(value)) throw new Error('This is not a Number');
    if (value <= 0) throw new Error('Not a Positive Number');
    return true;
  }),
  check('campus', 'Campus Not Selected').notEmpty(),
  check('lunch', 'Select Yes/No for Lunch').notEmpty(),
  check('postcode', 'Invalid Post Code Format').matches(/^[a-zA-Z]\d[a-zA-Z]\s\d[a-zA-Z]\d$/),
  check('phone', 'Invalid phone Number').matches(/^\d{3}(\s|-)\d{3}(\s|-)\d{4}$/),
  check('lunch').custom((value, { req }) => {
    if (typeof(value) != 'undefined') {
      if (value == 'yes' && req.body.tickets < 3) {
        throw new Error('When Lunch == Yes Buy 3 or more tickets');
      }
    } else {
      throw new Error('Lunch Selection (Yes/No) Not Completed');
    }
    return true;
  })
], (req, res) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    var lunch_index = -1, cost = 0, tax, total;

    var name = req.body.name;
    var email = req.body.email;
    var campus = req.body.campus;
    var tickets = req.body.tickets;
    var lunch = req.body.lunch;

    for (var i = 0; i < lunch.length; i++) {
      if (lunch[i].checked) {
        lunch_index = i;
        break;
      }
    }
    if (lunch_index > -1) lunch = lunch[lunch_index].value;

    if (tickets > 0) cost = 100 * tickets;
    if (lunch == 'yes') cost += 60;

    tax = cost * 0.13;
    total = cost + tax;

    var newOrder = new Order({
      name: name,
      email: email,
      phone: req.body.phone,
      postcode: req.body.postcode,
      lunch: lunch,
      ticket: tickets,
      campus: campus,
      sub: cost.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2)
    });

    newOrder.save().then((data) => {
      res.render('form', { recpt: data });
    }).catch((err) => {
      console.log('Data Saving Error!!!');
    });

  } else {
    res.render('form', { errors: errors.array() });
  }
});

app.get('/allOrders', (req, res) => {
  if (req.session.loggedIn) {
    Order.find({}).then((data) => {
      res.render('orders', { datax: data, logged: {
        name: req.session.user,
        status: req.session.loggedIn
      }});
    }).catch((err) => {
      console.log('Data Read Error');
    });
  } else {
    res.redirect('/login');
  }
});

app.get('/login', (req, res) => {
  res.render('login', { errors: [], loginError: undefined });
});

app.post('/login', [
  check('uname', 'UserName Empty').notEmpty(),
  check('pass', 'Password Empty').notEmpty()
], (req, res) => {
  const errors = validationResult(req);
  console.log(errors);
  if (errors.isEmpty()) {
    Admin.findOne({ username: req.body.uname }).then((data) => {
      if (data == null || data.password != req.body.pass) {
        res.render('login', { loginError: 'UserName or Password Incorrect' });
      } else {
        req.session.loggedIn = true;
        req.session.user = data.username;
        res.redirect('/allOrders');
      }
    }).catch((err) => {
      console.log('err');
    });
  } else {
    res.render('login', { errors: errors.array() });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.get('/orders/delete/:id', (req, res) => {
  if (!req.session.loggedIn) return res.redirect('/login');
  Order.findByIdAndDelete(req.params.id).then(() => {
    res.redirect('/allOrders');
  }).catch((err) => {
    console.log('Delete Error', err);
    res.redirect('/allOrders');
  });
});

app.get('/orders/edit/:id', (req, res) => {
  if (!req.session.loggedIn) return res.redirect('/login');
  Order.findById(req.params.id).then((order) => {
    res.render('edit-order', { order: order, errors: [] });
  }).catch((err) => {
    console.log('Find Error', err);
    res.redirect('/allOrders');
  });
});

app.post('/orders/edit/:id', [
  check('name', 'Name is Empty').notEmpty(),
  check('email', 'Not a valid Email').isEmail(),
  check('tickets', 'Ticket Not Selected').notEmpty().custom(value => {
    if (isNaN(value)) throw new Error('This is not a Number');
    if (value <= 0) throw new Error('Not a Positive Number');
    return true;
  }),
  check('campus', 'Campus Not Selected').notEmpty(),
  check('lunch', 'Select Yes/No for Lunch').notEmpty(),
  check('postcode', 'Invalid Post Code Format').matches(/^[a-zA-Z]\d[a-zA-Z]\s\d[a-zA-Z]\d$/),
  check('phone', 'Invalid phone Number').matches(/^\d{3}(\s|-)\d{3}(\s|-)\d{4}$/),
  check('lunch').custom((value, { req }) => {
    if (typeof(value) != 'undefined') {
      if (value == 'yes' && req.body.tickets < 3) {
        throw new Error('When Lunch == Yes Buy 3 or more tickets');
      }
    } else {
      throw new Error('Lunch Selection (Yes/No) Not Completed');
    }
    return true;
  })
], (req, res) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    var tickets = req.body.tickets;
    var lunch = req.body.lunch;
    var cost = 0;

    if (tickets > 0) cost = 100 * tickets;
    if (lunch == 'yes') cost += 60;

    var tax = cost * 0.13;
    var total = cost + tax;

    Order.findByIdAndUpdate(req.params.id, {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      postcode: req.body.postcode,
      lunch: lunch,
      ticket: tickets,
      campus: req.body.campus,
      sub: cost.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2)
    }).then(() => {
      res.redirect('/allOrders');
    }).catch((err) => {
      console.log('Update Error', err);
      res.redirect('/allOrders');
    });
  } else {
    Order.findById(req.params.id).then((order) => {
      order.name = req.body.name;
      order.email = req.body.email;
      order.phone = req.body.phone;
      order.postcode = req.body.postcode;
      order.lunch = req.body.lunch;
      order.ticket = req.body.tickets;
      order.campus = req.body.campus;
      res.render('edit-order', { order: order, errors: errors.array() });
    }).catch((err) => {
      console.log('Find Error', err);
      res.redirect('/allOrders');
    });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});