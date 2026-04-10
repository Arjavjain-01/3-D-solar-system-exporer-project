# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_04_08_000002) do
  create_table "moons", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.decimal "distance_from_sun", precision: 20, scale: 10
    t.decimal "mass", precision: 20, scale: 10
    t.string "name", null: false
    t.decimal "orbital_period", precision: 20, scale: 10
    t.integer "planet_id", null: false
    t.decimal "radius", precision: 20, scale: 10
    t.string "texture_url"
    t.decimal "tilt_angle", precision: 10, scale: 5
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_moons_on_name"
    t.index ["planet_id"], name: "index_moons_on_planet_id"
  end

  create_table "planets", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.decimal "distance_from_sun", precision: 20, scale: 10
    t.decimal "mass", precision: 20, scale: 10
    t.string "name", null: false
    t.decimal "orbital_period", precision: 20, scale: 10
    t.decimal "radius", precision: 20, scale: 10
    t.string "texture_url"
    t.decimal "tilt_angle", precision: 10, scale: 5
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_planets_on_name", unique: true
  end

  add_foreign_key "moons", "planets"
end
