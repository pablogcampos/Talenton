import React from 'react';
import type {CandidateRecord} from '../../types';
import {AltaForm} from '../training/AltaForm';
export function ValidacionAltaModal({isOpen,onClose,candidate,onSuccess}:{isOpen:boolean;onClose:()=>void;candidate:CandidateRecord;onSuccess?:()=>void}){
 return isOpen?<AltaForm candidate={candidate} onClose={onClose} onSuccess={()=>{onClose();onSuccess?.();}}/>:null;
}
