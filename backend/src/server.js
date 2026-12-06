require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path')

const usersRoutes = require('./routes/users.routes');
const authRoutes = require('./routes/auth.routes');

const app = express();

app.use(cors());
app.use(express.json());

/*
* API Routes
*/
app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);

/*
 * Frontend Static Files
 */
app.use(
    express.static(
        path.join(
          __dirname, 
          '../../frontend/pages')
    )
);

app.use(
    '/css',
    express.static(
        path.join(
            __dirname,
              '../../frontend/css'
        )
    )
);

app.use(
    '/js',
    express.static(
        path.join(
            __dirname,
            '../../frontend/js'
        )
    )
);

/*
* Login Page
*/
app.get('/', (req, res) => {
  res.sendFile(
    path.resolve(
      __dirname,
      '../../frontend/pages/login.html'
    )
  );
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

//const authRoutes = require('./routes/auth.routes');
//app.use('/api/auth', authRoutes)