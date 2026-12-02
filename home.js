const inputCustomer = 
[{name: "Nate", address: "123 Main Street"},
    {name: "James", address: "1834 South Charles"},
    {name: "Tupuc", address: "222 Thugs Mansion Drive"},
    {name: "Fred", address: "5 Cavan Green Circle"},
    {name: "cassie", address: "56 Riverside Avenue"}
]

console.log(inputCustomer)

db.customers.insertMany(inputCustomer)

db.customers.find().sort({name: 1})

db.customers.updateOne({name: "Cassie"}, {$set: {address: "1244 William Street"}})