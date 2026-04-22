import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
// import { SwUpdate } from '@angular/se'

@Injectable({
  providedIn: 'root'
})
export class UpdateService {

  public updateAvailable$ = new BehaviorSubject<boolean>(false)

  // constructor(private swUpdate : SwUpdate) { }

  // //check wheater update is available or not
  // isAvailableUpdate(){
  //   if()
  // }
}
