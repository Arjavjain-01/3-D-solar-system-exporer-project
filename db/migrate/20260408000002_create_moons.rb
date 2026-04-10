class CreateMoons < ActiveRecord::Migration[8.1]
  def change
    create_table :moons do |t|
      t.string :name, null: false
      t.decimal :mass, precision: 20, scale: 10
      t.decimal :radius, precision: 20, scale: 10
      t.decimal :orbital_period, precision: 20, scale: 10
      t.decimal :distance_from_sun, precision: 20, scale: 10
      t.string :texture_url
      t.decimal :tilt_angle, precision: 10, scale: 5
      t.references :planet, null: false, foreign_key: true

      t.timestamps
    end
    
    add_index :moons, :name
  end
end
