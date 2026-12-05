import { defineStore } from "pinia";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  QuerySnapshot,
  QueryDocumentSnapshot,
  onSnapshot, 
  query, 
  where
} from "firebase/firestore";
import { User, onAuthStateChanged, Unsubscribe } from "firebase/auth"
import { auth } from "../firebase.ts"

import { ref } from "vue"

const unsub = ref(() => {})
const unsubCheck = ref(false)

const basesArray = [
  { "id": "b1", "name": "Black Tea", "color": "#8B4513" },
  { "id": "b2", "name": "Green Tea", "color": "#C8E6C9" },
  { "id": "b3", "name": "Coffee", "color": "#6F4E37" }
]

const creamersArray = [
  { "id": "c1", "name": "No Cream", "color": "transparent" },
  { "id": "c2", "name": "Milk", "color": "AliceBlue" },
  { "id": "c3", "name": "Cream", "color": "#F5F5DC" },
  { "id": "c4", "name": "Half & Half", "color": "#FFFACD" }
]

const syrupsArray = [
  { "id": "s1", "name": "No Syrup", "color": "transparent" },
  { "id": "s2", "name": "Vanilla", "color": "#FFEFD5" },
  { "id": "s3", "name": "Caramel", "color": "#DAA520" },
  { "id": "s4", "name": "Hazelnut", "color": "#6B4423" }
]

basesArray.forEach( async (b: any) => {
  const baseDoc = doc(db, "base", b.id)
  await setDoc(baseDoc, {id: b.id, name: b.name, color: b.color})
})

creamersArray.forEach( async (c: any) => {
  const creamerDoc = doc(db, "creamer", c.id)
  await setDoc(creamerDoc, {id: c.id, name: c.name, color: c.color})
})

syrupsArray.forEach( async (s: any) => {
  const syrupDoc = doc(db, "syrup", s.id)
  await setDoc(syrupDoc, {id: s.id, name: s.name, color: s.color})
})

async function loadData(collectName: string) {
  try{
    const dataArray: any = []
    const dataDocs: QuerySnapshot = await getDocs(collection(db, collectName))
    dataDocs.forEach((d: QueryDocumentSnapshot) => {
      dataArray.push(d.data())
    })

    return dataArray
  }
  catch(error) {
    console.error(error)
  }
}

async function addBev(beverage: BeverageType, user: User) {
  const bevDoc = doc(db, "beverages", beverage.id)
  await setDoc(bevDoc, beverage)
  return true
}

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
    countBev: 0 as number,
    message: ''
  }),

  actions: {
    init() {
      loadData("base").then((b) => {
        this.bases = b
        this.currentBase = this.bases[0]
      })
      loadData("creamer").then((c) => {
        this.creamers = c
        this.currentCreamer = this.creamers[0]
      })
      loadData("syrup").then((s) => {
        this.syrups = s
        this.currentSyrup = this.syrups[0]
      })
    },


    signOutFun(){
      unsubCheck.value = true
      this.setUser(null)
      this.message = ""
    },

    makeBeverage() {
      console.log("make bev")
      if(!this.user){
        this.message = "No user logged in, please sign in first."
        console.log(this.message)
        return
      }

      if(this.currentName.length > 0){
        if(this.currentBase !== null && this.currentSyrup !== null && this.currentCreamer !== null){
          this.countBev += 1
          const bevId = this.user.uid + "-bev" + this.countBev

          this.currentBeverage = {
            id: bevId,
            name: this.currentName,
            temp: this.currentTemp,
            base: this.currentBase,
            syrup: this.currentSyrup,
            creamer: this.currentCreamer,
            created_by: this.user.uid
          }
          this.beverages.push(
            this.currentBeverage
          )

          addBev(this.currentBeverage, this.user)
          this.message = "Beverage " +this.currentName+" made successfully!"
          console.log(this.message)
        }
        else{
          this.message = "Please complete all beverage options and the name before making a beverage."
          console.log(this.message)
      }
      }
            
    },

    showBeverage() {
      if(this.currentBeverage !== null){
        if(this.currentBeverage.base != null){
          this.currentBase = this.currentBeverage.base;
        }
      if(this.currentBeverage.temp != null){
        this.currentTemp = this.currentBeverage.temp;
      }
      if(this.currentBeverage.syrup != null){
        this.currentSyrup = this.currentBeverage.syrup;
      }
      if(this.currentBeverage.creamer != null){
        this.currentCreamer = this.currentBeverage.creamer;
      }
    }
    },

    setUser(user: User | null) {
      if(unsubCheck){
        this.beverages = []
        unsub.value()
        unsub.value = () => {} 
        unsubCheck.value = false
        console.log("unsubscribed: ", unsub.value)
      }

      if(user){
        this.user = user

        // AI code start:
        const bevQ = query(collection(db, "beverages"), where("created_by", "==", this.user.uid))
        unsub.value = onSnapshot(bevQ, (snap) => {

          snap.docChanges().forEach((change) => {
            if(change.type === "added"){
              this.beverages.push({
                id: change.doc.id,
                name: change.doc.data().name,
                temp: change.doc.data().temp,
                base: change.doc.data().base,
                syrup: change.doc.data().syrup,
                creamer: change.doc.data().creamer,
                created_by: change.doc.data().created_by
              })
            }
          })
        }) 
        // AI code end
      }

      if(user === null){
        this.beverages = []
        console.log("bev empty list")
      }
      }
    }
  });
